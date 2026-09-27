import Redis from 'ioredis';
import { config } from '../config';
import { PublicProfile } from '@shared/types';
import { memoryDb } from '../database/memoryDb';
import { v4 as uuidv4 } from 'uuid';

export interface MatchPair {
  roomId: string;
  userA: { userId: string; socketId: string; profile: PublicProfile };
  userB: { userId: string; socketId: string; profile: PublicProfile };
}

export interface QueuedUser {
  userId: string;
  socketId: string;
  profile: PublicProfile;
  joinedAt: number;
}

export class Matchmaker {
  private redis: Redis | null = null;
  private isRedisConnected = false;

  // Local in-memory structures (used directly or as fallback)
  private memoryQueue: QueuedUser[] = [];
  private memoryActiveRooms: Map<string, { userA: QueuedUser; userB: QueuedUser; startedAt: number }> = new Map();
  private userToRoom: Map<string, string> = new Map(); // userId -> roomId
  private recentPartners: Map<string, Set<string>> = new Map(); // userId -> Set of recently skipped userIds
  private onlineUsers: Map<string, { socketId: string; profile: PublicProfile; lastPing: number }> = new Map();

  constructor() {
    this.initRedis();
  }

  private initRedis() {
    if (config.redisUrl) {
      try {
        this.redis = new Redis(config.redisUrl, {
          maxRetriesPerRequest: 1,
          retryStrategy: () => null, // don't hang if offline
          connectTimeout: 2500,
        });

        this.redis.on('connect', () => {
          console.log('✅ Matchmaker connected to Redis');
          this.isRedisConnected = true;
        });

        this.redis.on('error', (err) => {
          console.warn('⚠️ Redis error/unavailable. Falling back to high-speed in-memory matchmaking:', err.message);
          this.isRedisConnected = false;
        });
      } catch (err) {
        console.warn('⚠️ Redis initialization error, using in-memory matchmaker:', err);
        this.isRedisConnected = false;
      }
    } else {
      console.log('ℹ️ No REDIS_URL supplied, using in-memory real-time matchmaking queue.');
    }
  }

  // Record user online
  public setUserOnline(userId: string, socketId: string, profile: PublicProfile) {
    this.onlineUsers.set(userId, { socketId, profile, lastPing: Date.now() });
    if (this.isRedisConnected && this.redis) {
      this.redis.sadd('nexo:online_users', userId).catch(() => {});
    }
  }

  // Record user offline
  public setUserOffline(userId: string) {
    this.onlineUsers.delete(userId);
    this.removeFromQueue(userId);
    if (this.isRedisConnected && this.redis) {
      this.redis.srem('nexo:online_users', userId).catch(() => {});
    }
  }

  public getOnlineCount(): number {
    // Return live active connected sockets
    return Math.max(1, this.onlineUsers.size);
  }

  // Add user to matchmaking queue
  public enqueue(user: QueuedUser): MatchPair | null {
    // 1. Remove if already in queue or room
    this.removeFromQueue(user.userId);
    this.leaveRoom(user.userId);

    // 2. Try to find a match immediately from available candidates in queue
    const partnerIndex = this.findCompatiblePartner(user);

    if (partnerIndex !== -1) {
      const partner = this.memoryQueue.splice(partnerIndex, 1)[0];

      // Form room
      const roomId = `room_${uuidv4()}`;
      this.memoryActiveRooms.set(roomId, {
        userA: user,
        userB: partner,
        startedAt: Date.now(),
      });

      this.userToRoom.set(user.userId, roomId);
      this.userToRoom.set(partner.userId, roomId);

      // Track recent skip/pair to prevent immediate repeats
      this.recordRecentPartner(user.userId, partner.userId);
      this.recordRecentPartner(partner.userId, user.userId);

      return {
        roomId,
        userA: user,
        userB: partner,
      };
    }

    // 3. No instant match, push to queue
    this.memoryQueue.push(user);
    return null;
  }

  private findCompatiblePartner(candidate: QueuedUser): number {
    for (let i = 0; i < this.memoryQueue.length; i++) {
      const queued = this.memoryQueue[i];

      // Don't match with self
      if (queued.userId === candidate.userId) continue;

      // Check if blocked by either party
      if (memoryDb.isBlocked(candidate.userId, queued.userId)) {
        continue;
      }

      // Check if recently skipped/matched
      const candidateRecent = this.recentPartners.get(candidate.userId);
      if (candidateRecent && candidateRecent.has(queued.userId)) {
        // If there are other candidates, prefer someone else
        if (this.memoryQueue.length > 1) {
          continue;
        }
      }

      // Found suitable partner!
      return i;
    }

    return -1;
  }

  private recordRecentPartner(userId: string, partnerId: string) {
    if (!this.recentPartners.has(userId)) {
      this.recentPartners.set(userId, new Set());
    }
    const recent = this.recentPartners.get(userId)!;
    recent.add(partnerId);

    // Keep recent memory bounded to last 5
    if (recent.size > 5) {
      const first = recent.values().next().value;
      if (first) recent.delete(first);
    }
  }

  public removeFromQueue(userId: string): boolean {
    const prevLen = this.memoryQueue.length;
    this.memoryQueue = this.memoryQueue.filter(u => u.userId !== userId);
    return this.memoryQueue.length < prevLen;
  }

  public getRoom(roomId: string): { userA: QueuedUser; userB: QueuedUser; startedAt: number } | null {
    return this.memoryActiveRooms.get(roomId) || null;
  }

  public destroyRoom(roomId: string): { userA: QueuedUser; userB: QueuedUser } | null {
    const room = this.memoryActiveRooms.get(roomId);
    if (!room) return null;
    this.memoryActiveRooms.delete(roomId);
    this.userToRoom.delete(room.userA.userId);
    this.userToRoom.delete(room.userB.userId);
    return { userA: room.userA, userB: room.userB };
  }

  public getRoomByUserId(userId: string): { roomId: string; room: { userA: QueuedUser; userB: QueuedUser; startedAt: number } } | null {
    const roomId = this.userToRoom.get(userId);
    if (!roomId) return null;
    const room = this.memoryActiveRooms.get(roomId);
    if (!room) return null;
    return { roomId, room };
  }

  public leaveRoom(userId: string): { roomId: string; partner: QueuedUser } | null {
    const current = this.getRoomByUserId(userId);
    if (!current) return null;

    const { roomId, room } = current;
    const partner = room.userA.userId === userId ? room.userB : room.userA;

    // Destroy temporary room completely (no traces left)
    this.memoryActiveRooms.delete(roomId);
    this.userToRoom.delete(room.userA.userId);
    this.userToRoom.delete(room.userB.userId);

    return { roomId, partner };
  }

  public isUserInChat(userId: string): boolean {
    return this.userToRoom.has(userId);
  }

  public isUserSearching(userId: string): boolean {
    return this.memoryQueue.some(u => u.userId === userId);
  }
}

export const matchmaker = new Matchmaker();
