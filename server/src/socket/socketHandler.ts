import { Server, Socket } from 'socket.io';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  PublicProfile,
  TemporaryMessage
} from '@shared/types';
import { matchmaker } from '../matchmaking/redisMatchmaker';
import { db } from '../database/db';
import { v4 as uuidv4 } from 'uuid';

const userSocketMap = new Map<string, string>();
const socketUserMap = new Map<string, { userId: string; profile: PublicProfile }>();

export function setupSocketHandlers(io: Server<ClientToServerEvents, ServerToClientEvents>) {
  const getAccurateOnlineCount = () => {
    const clientsCount = io.engine?.clientsCount || io.sockets.sockets.size || 0;
    const matchmakerCount = matchmaker.getOnlineCount();
    return Math.max(1, clientsCount, matchmakerCount);
  };

  const broadcastOnlineCount = () => {
    const count = getAccurateOnlineCount();
    io.emit('user:onlineCount', { count });
  };

  setInterval(broadcastOnlineCount, 5000);

  io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
    socket.emit('user:onlineCount', { count: getAccurateOnlineCount() });
    broadcastOnlineCount();

    // 1. Initial Handshake & User registration
    socket.on('user:init', ({ userProfile }) => {
      if (!userProfile || !userProfile.id) return;

      const userId = userProfile.id;
      userSocketMap.set(userId, socket.id);
      socketUserMap.set(socket.id, { userId, profile: userProfile });

      matchmaker.setUserOnline(userId, socket.id, userProfile);
      socket.broadcast.emit('friend:onlineStatus', { userId, isOnline: true });
      broadcastOnlineCount();
    });

    // 2. Start Matchmaking Queue
    socket.on('match:start', () => {
      let userData = socketUserMap.get(socket.id);
      if (!userData) {
        const fallbackUserId = `user_${socket.id.slice(0, 8)}`;
        const fallbackProfile: PublicProfile = {
          id: fallbackUserId,
          anonymousNumber: Math.floor(1000 + Math.random() * 9000),
          displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
          avatarUrl: 'M1',
          bio: 'Online & ready to chat',
          interests: ['General'],
        };
        userData = { userId: fallbackUserId, profile: fallbackProfile };
        userSocketMap.set(fallbackUserId, socket.id);
        socketUserMap.set(socket.id, userData);
        matchmaker.setUserOnline(fallbackUserId, socket.id, fallbackProfile);
      }

      const { userId, profile } = userData;
      socket.emit('match:searching');

      const match = matchmaker.enqueue({
        userId,
        socketId: socket.id,
        profile,
        joinedAt: Date.now(),
      });

      if (match) {
        const { roomId, userA, userB } = match;

        socket.join(roomId);
        const partnerSocket = io.sockets.sockets.get(userB.socketId === socket.id ? userA.socketId : userB.socketId);
        if (partnerSocket) {
          partnerSocket.join(roomId);
        }

        io.to(userA.socketId).emit('match:found', {
          roomId,
          partner: userB.profile,
        });

        io.to(userB.socketId).emit('match:found', {
          roomId,
          partner: userA.profile,
        });
      }
    });

    // 3. Cancel Matchmaking
    socket.on('match:cancel', () => {
      const userData = socketUserMap.get(socket.id);
      if (userData) {
        matchmaker.removeFromQueue(userData.userId);
        socket.emit('match:cancelled');
      }
    });

    // 4. Temporary Random Chat - Send Message (NEVER saved to permanent DB)
    socket.on('chat:send', ({ roomId, content, replyTo }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || !content || !content.trim()) return;

      const trimmed = content.trim().slice(0, 1000);
      const tempMessage: TemporaryMessage = {
        id: uuidv4(),
        roomId,
        senderId: userData.userId,
        content: trimmed,
        timestamp: Date.now(),
        replyTo: replyTo ? {
          id: replyTo.id,
          senderName: replyTo.senderName,
          content: replyTo.content.slice(0, 200),
        } : undefined,
      };

      // Broadcast only to members of the temporary room
      io.to(roomId).emit('chat:message', tempMessage);
    });

    // 5. Temporary Random Chat - Typing
    socket.on('chat:typing', ({ roomId, isTyping }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      socket.to(roomId).emit('chat:typing', {
        senderId: userData.userId,
        isTyping,
      });
    });

    // 6. Temporary Random Chat - NEXT PERSON
    socket.on('chat:next', ({ roomId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      socket.to(roomId).emit('chat:partnerLeft', { reason: 'next' });

      matchmaker.leaveRoom(userData.userId);
      socket.leave(roomId);

      socket.emit('match:searching');
      const match = matchmaker.enqueue({
        userId: userData.userId,
        socketId: socket.id,
        profile: userData.profile,
        joinedAt: Date.now(),
      });

      if (match) {
        const { roomId: newRoomId, userA, userB } = match;
        socket.join(newRoomId);
        const partnerSocket = io.sockets.sockets.get(userB.socketId === socket.id ? userA.socketId : userB.socketId);
        if (partnerSocket) partnerSocket.join(newRoomId);

        io.to(userA.socketId).emit('match:found', {
          roomId: newRoomId,
          partner: userB.profile,
        });

        io.to(userB.socketId).emit('match:found', {
          roomId: newRoomId,
          partner: userA.profile,
        });
      }
    });

    // 7. Temporary Random Chat - LEAVE CHAT
    socket.on('chat:leave', ({ roomId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      socket.to(roomId).emit('chat:partnerLeft', { reason: 'left' });
      matchmaker.leaveRoom(userData.userId);
      socket.leave(roomId);
    });

    // 8. Temporary Random Chat - Instant In-Chat Friend Request
    socket.on('chat:friendRequest', async ({ roomId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const roomData = matchmaker.getRoomByUserId(userData.userId);
      const partner = roomData ? (roomData.room.userA.userId === userData.userId ? roomData.room.userB : roomData.room.userA) : null;

      let requestId = `req_${uuidv4()}`;
      if (partner) {
        try {
          const req = await db.sendFriendRequest(userData.userId, partner.userId);
          requestId = req.id;
        } catch (e) {
          // ignore duplicate request
        }
      }

      socket.to(roomId).emit('chat:friendRequest', {
        sender: userData.profile,
        requestId,
      });
    });

    // 9. Temporary Random Chat - Instant In-Chat Friend Response
    socket.on('chat:friendResponse', async ({ roomId, accept, requestId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const roomData = matchmaker.getRoomByUserId(userData.userId);
      const partner = roomData ? (roomData.room.userA.userId === userData.userId ? roomData.room.userB : roomData.room.userA) : null;

      if (partner) {
        try {
          if (accept) {
            if (requestId) {
              await db.respondFriendRequest(requestId, true);
            }
          } else if (requestId) {
            await db.respondFriendRequest(requestId, false);
          }
        } catch (e) {
          console.warn('Friend response db error:', e);
        }
      }

      // Broadcast response to both users in the room
      io.to(roomId).emit('chat:friendResponse', {
        accepted: accept,
        responderName: userData.profile.displayName,
      });
    });

    // 8. Persistent Friend Chat - Send Message
    socket.on('friend:send', async ({ receiverId, content, conversationId, replyTo }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || !content.trim()) return;

      const friends = await db.areFriends(userData.userId, receiverId);
      if (!friends) return;

      const conv = conversationId
        ? { id: conversationId }
        : await db.getOrCreateConversation(userData.userId, receiverId);

      const msg = await db.addPersistentMessage(conv.id, userData.userId, receiverId, content.trim(), undefined, replyTo);

      socket.emit('friend:message', msg);

      const receiverSocketId = userSocketMap.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('friend:message', msg);
      }
    });

    // 9. Persistent Friend Chat - Typing
    socket.on('friend:typing', ({ receiverId, conversationId, isTyping }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const receiverSocketId = userSocketMap.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('friend:typing', {
          senderId: userData.userId,
          conversationId,
          isTyping,
        });
      }
    });

    // 10. Real-time Friend Requests
    socket.on('friend:sendRequest', async ({ targetUserId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || userData.userId === targetUserId) return;

      const blocked = await db.isBlocked(userData.userId, targetUserId);
      const friends = await db.areFriends(userData.userId, targetUserId);
      if (blocked || friends) return;

      const request = await db.sendFriendRequest(userData.userId, targetUserId);

      const targetSocketId = userSocketMap.get(targetUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('friend:requestReceived', request);
      }
    });

    socket.on('friend:respondRequest', async ({ requestId, accept }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const req = await db.respondFriendRequest(requestId, accept);
      if (!req) return;

      const senderSocketId = userSocketMap.get(req.senderId);
      if (accept) {
        const partnerProfile = await db.getPublicProfile(userData.userId);
        if (senderSocketId && partnerProfile) {
          const userFriends = await db.getFriendships(req.senderId);
          const friendship = userFriends.find(f => f.friendId === userData.userId);
          if (friendship) {
            io.to(senderSocketId).emit('friend:requestAccepted', {
              friendship,
              partner: partnerProfile,
            });
          }
        }
      } else {
        if (senderSocketId) {
          io.to(senderSocketId).emit('friend:requestDeclined', { requestId });
        }
      }
    });

    // 11. User Block
    socket.on('user:block', async ({ targetUserId, currentRoomId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      await db.blockUser(userData.userId, targetUserId);

      if (currentRoomId) {
        socket.to(currentRoomId).emit('chat:partnerLeft', { reason: 'left' });
        matchmaker.leaveRoom(userData.userId);
        socket.leave(currentRoomId);
      }
    });

    // 12. Disconnect Handler
    socket.on('disconnect', () => {
      const userData = socketUserMap.get(socket.id);
      if (userData) {
        const { userId } = userData;

        const left = matchmaker.leaveRoom(userId);
        if (left) {
          io.to(left.roomId).emit('chat:partnerLeft', { reason: 'disconnected' });
        }

        matchmaker.setUserOffline(userId);
        userSocketMap.delete(userId);
        socketUserMap.delete(socket.id);

        socket.broadcast.emit('friend:onlineStatus', { userId, isOnline: false });
      }
      broadcastOnlineCount();
    });
  });
}
