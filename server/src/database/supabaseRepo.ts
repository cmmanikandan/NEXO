import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {
  // ignore
}

import { Pool } from 'pg';
import {
  UserProfile,
  PublicProfile,
  Friendship,
  FriendRequest,
  PersistentMessage,
  Conversation,
  BlockedUser,
  UserReport,
  NexoNotification,
  MessageReply
} from '@shared/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Resolves Supabase connection strings to IPv4 pooler format if needed.
 * Render and many cloud hosts do not support IPv6 outbound.
 * Direct connections to db.<ref>.supabase.co resolve only to IPv6 AAAA records,
 * which triggers connect ENETUNREACH in Node.js.
 * The Supabase pooler (aws-0-<region>.pooler.supabase.com) provides IPv4 connectivity.
 */
function resolveSupabaseConnectionString(urlStr?: string): string | undefined {
  if (!urlStr) return undefined;
  try {
    const u = new URL(urlStr);
    const match = u.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/);
    if (match) {
      const ref = match[1];
      const region = process.env.SUPABASE_REGION || 'ap-south-1';
      u.hostname = `aws-0-${region}.pooler.supabase.com`;
      if (!u.username.includes('.')) {
        u.username = `${u.username}.${ref}`;
      }
      u.port = '6543'; // Transaction pooler port for IPv4
      console.log(`🔌 Converted direct Supabase IPv6 host to IPv4 Pooler: ${u.hostname}:${u.port}`);
    }
    return u.toString();
  } catch {
    return urlStr;
  }
}

const connectionString = resolveSupabaseConnectionString(process.env.DATABASE_URL);

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 7000,
});

pool.on('error', (err) => {
  console.error('Unexpected pg-pool error:', err.message);
});

export class SupabaseRepo {
  private pool = pool;

  constructor() {
    this.pool.query('ALTER TABLE persistent_messages ADD COLUMN IF NOT EXISTS reply_to JSONB;').catch((e) => {
      console.warn('Note: reply_to column check:', e.message);
    });
    this.pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_version VARCHAR(32);
      ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP WITH TIME ZONE;
    `).then(() => {
      console.log('✅ Terms columns active in users table');
    }).catch((e) => {
      console.error('Error ensuring terms columns in users table:', e.message);
    });
  }

  // 1. Users & Profiles
  async getProfileByFirebaseUid(firebaseUid: string): Promise<UserProfile | null> {
    const res = await this.pool.query(
      `SELECT u.id, u.firebase_uid, u.anonymous_number, u.terms_accepted, u.terms_version, u.terms_accepted_at,
              p.display_name, p.avatar_url, p.bio, p.interests, u.created_at, u.updated_at
       FROM users u
       JOIN profiles p ON u.id = p.id
       WHERE u.firebase_uid = $1`,
      [firebaseUid]
    );

    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      firebaseUid: r.firebase_uid,
      anonymousNumber: r.anonymous_number,
      displayName: r.display_name,
      avatarUrl: r.avatar_url,
      bio: r.bio || '',
      interests: r.interests || [],
      termsAccepted: Boolean(r.terms_accepted),
      termsVersion: r.terms_version || undefined,
      termsAcceptedAt: r.terms_accepted_at ? r.terms_accepted_at.toISOString() : undefined,
      createdAt: r.created_at.toISOString(),
      updatedAt: r.updated_at.toISOString(),
    };
  }

  async getPublicProfile(userId: string): Promise<PublicProfile | null> {
    const res = await this.pool.query(
      `SELECT u.id, u.anonymous_number, p.display_name, p.avatar_url, p.bio, p.interests
       FROM users u
       JOIN profiles p ON u.id = p.id
       WHERE u.id = $1`,
      [userId]
    );

    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      anonymousNumber: r.anonymous_number,
      displayName: r.display_name,
      avatarUrl: r.avatar_url,
      bio: r.bio || '',
      interests: r.interests || [],
    };
  }

  async createOrGetUser(firebaseUid: string): Promise<UserProfile> {
    const existing = await this.getProfileByFirebaseUid(firebaseUid);
    if (existing) return existing;

    const id = uuidv4();
    const countRes = await this.pool.query('SELECT count(*) as total FROM users');
    const anonNum = 4821 + parseInt(countRes.rows[0].total, 10);
    const displayName = `Anonymous #${anonNum}`;
    const avatarUrl = `avatar-${(anonNum % 12) + 1}`;
    const bio = 'Just here to meet interesting people.';
    const interests = ['Gaming', 'Music'];

    await this.pool.query(
      `INSERT INTO users (id, firebase_uid, anonymous_number, terms_accepted, terms_version, terms_accepted_at) VALUES ($1, $2, $3, TRUE, '2026-09-01', NOW())`,
      [id, firebaseUid, anonNum]
    );

    await this.pool.query(
      `INSERT INTO profiles (id, display_name, avatar_url, bio, interests) VALUES ($1, $2, $3, $4, $5)`,
      [id, displayName, avatarUrl, bio, interests]
    );

    return {
      id,
      firebaseUid,
      anonymousNumber: anonNum,
      displayName,
      avatarUrl,
      bio,
      interests,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async updateProfile(userId: string, data: Partial<Pick<UserProfile, 'displayName' | 'avatarUrl' | 'bio' | 'interests'>>): Promise<UserProfile | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (data.displayName !== undefined) {
      updates.push(`display_name = $${idx++}`);
      values.push(data.displayName);
    }
    if (data.avatarUrl !== undefined) {
      updates.push(`avatar_url = $${idx++}`);
      values.push(data.avatarUrl);
    }
    if (data.bio !== undefined) {
      updates.push(`bio = $${idx++}`);
      values.push(data.bio);
    }
    if (data.interests !== undefined) {
      updates.push(`interests = $${idx++}`);
      values.push(data.interests);
    }

    if (updates.length > 0) {
      values.push(userId);
      await this.pool.query(
        `UPDATE profiles SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${idx}`,
        values
      );
    }

    const updated = await this.getPublicProfile(userId);
    if (!updated) return null;

    return {
      ...updated,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // 2. Friendships
  async getFriendships(userId: string): Promise<Friendship[]> {
    const res = await this.pool.query(
      `SELECT f.id, f.user_id, f.friend_id, f.status, f.created_at,
              u.anonymous_number, p.display_name, p.avatar_url, p.bio, p.interests
       FROM friendships f
       JOIN users u ON f.friend_id = u.id
       JOIN profiles p ON u.id = p.id
       WHERE f.user_id = $1 AND f.status = 'active'`,
      [userId]
    );

    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      friendId: r.friend_id,
      status: r.status,
      createdAt: r.created_at.toISOString(),
      friend: {
        id: r.friend_id,
        anonymousNumber: r.anonymous_number,
        displayName: r.display_name,
        avatarUrl: r.avatar_url,
        bio: r.bio,
        interests: r.interests,
      }
    }));
  }

  async areFriends(userA: string, userB: string): Promise<boolean> {
    const res = await this.pool.query(
      `SELECT id FROM friendships WHERE user_id = $1 AND friend_id = $2 AND status = 'active'`,
      [userA, userB]
    );
    return res.rows.length > 0;
  }

  async createFriendship(userA: string, userB: string) {
    const id1 = uuidv4();
    const id2 = uuidv4();

    await this.pool.query(
      `INSERT INTO friendships (id, user_id, friend_id, status)
       VALUES ($1, $2, $3, 'active')
       ON CONFLICT (user_id, friend_id) DO NOTHING`,
      [id1, userA, userB]
    );

    await this.pool.query(
      `INSERT INTO friendships (id, user_id, friend_id, status)
       VALUES ($1, $2, $3, 'active')
       ON CONFLICT (user_id, friend_id) DO NOTHING`,
      [id2, userB, userA]
    );

    await this.getOrCreateConversation(userA, userB);
  }

  // 3. Friend Requests
  async sendFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest> {
    const id = uuidv4();
    const res = await this.pool.query(
      `INSERT INTO friend_requests (id, sender_id, receiver_id, status)
       VALUES ($1, $2, $3, 'pending')
       ON CONFLICT (sender_id, receiver_id) DO UPDATE SET status = 'pending', updated_at = NOW()
       RETURNING id, created_at`,
      [id, senderId, receiverId]
    );

    const sender = await this.getPublicProfile(senderId);

    // Create persistent notification for receiver
    await this.createNotification(
      receiverId,
      'friend_request',
      'New Friend Request',
      `${sender?.displayName || 'Someone'} sent you a friend request.`,
      { requestId: res.rows[0].id, senderId }
    );

    return {
      id: res.rows[0].id,
      senderId,
      receiverId,
      sender: sender || undefined,
      status: 'pending',
      createdAt: res.rows[0].created_at.toISOString(),
    };
  }

  async getFriendRequests(receiverId: string): Promise<FriendRequest[]> {
    const res = await this.pool.query(
      `SELECT fr.id, fr.sender_id, fr.receiver_id, fr.status, fr.created_at,
              u.anonymous_number, p.display_name, p.avatar_url, p.bio, p.interests
       FROM friend_requests fr
       JOIN users u ON fr.sender_id = u.id
       JOIN profiles p ON u.id = p.id
       WHERE fr.receiver_id = $1 AND fr.status = 'pending'`,
      [receiverId]
    );

    return res.rows.map(r => ({
      id: r.id,
      senderId: r.sender_id,
      receiverId: r.receiver_id,
      status: r.status,
      createdAt: r.created_at.toISOString(),
      sender: {
        id: r.sender_id,
        anonymousNumber: r.anonymous_number,
        displayName: r.display_name,
        avatarUrl: r.avatar_url,
        bio: r.bio,
        interests: r.interests,
      }
    }));
  }

  async respondFriendRequest(requestId: string, accept: boolean): Promise<FriendRequest | null> {
    const status = accept ? 'accepted' : 'declined';
    const res = await this.pool.query(
      `UPDATE friend_requests SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, requestId]
    );

    if (res.rows.length === 0) return null;
    const req = res.rows[0];

    if (accept) {
      await this.createFriendship(req.sender_id, req.receiver_id);
      const receiver = await this.getPublicProfile(req.receiver_id);
      await this.createNotification(
        req.sender_id,
        'friend_accepted',
        'Friend Request Accepted',
        `${receiver?.displayName || 'Someone'} accepted your friend request!`,
        { friendId: req.receiver_id }
      );
    }

    return {
      id: req.id,
      senderId: req.sender_id,
      receiverId: req.receiver_id,
      status,
      createdAt: req.created_at.toISOString(),
    };
  }

  // 4. Persistent Conversations & Messages (Accepted Friends ONLY)
  async getOrCreateConversation(userA: string, userB: string): Promise<Conversation> {
    const [u1, u2] = [userA, userB].sort();
    const existing = await this.pool.query(
      `SELECT id, created_at, updated_at FROM conversations WHERE user1_id = $1 AND user2_id = $2`,
      [u1, u2]
    );

    let convId: string;
    let updatedAt: string;

    if (existing.rows.length > 0) {
      convId = existing.rows[0].id;
      updatedAt = existing.rows[0].updated_at.toISOString();
    } else {
      convId = uuidv4();
      const insert = await this.pool.query(
        `INSERT INTO conversations (id, user1_id, user2_id) VALUES ($1, $2, $3) RETURNING created_at, updated_at`,
        [convId, u1, u2]
      );
      updatedAt = insert.rows[0].updated_at.toISOString();
    }

    const partnerId = userA === u1 ? u2 : u1;
    const partner = await this.getPublicProfile(partnerId);

    return {
      id: convId,
      friend: partner!,
      unreadCount: 0,
      updatedAt,
    };
  }

  async getConversations(userId: string): Promise<Conversation[]> {
    const res = await this.pool.query(
      `SELECT c.id, c.updated_at,
              CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END as friend_id,
              u.anonymous_number, p.display_name, p.avatar_url, p.bio, p.interests,
              (SELECT content FROM persistent_messages pm WHERE pm.conversation_id = c.id AND pm.created_at >= NOW() - INTERVAL '24 hours' ORDER BY pm.created_at DESC LIMIT 1) as last_content,
              (SELECT created_at FROM persistent_messages pm WHERE pm.conversation_id = c.id AND pm.created_at >= NOW() - INTERVAL '24 hours' ORDER BY pm.created_at DESC LIMIT 1) as last_time,
              (SELECT count(*) FROM persistent_messages pm WHERE pm.conversation_id = c.id AND pm.receiver_id = $1 AND pm.is_read = FALSE AND pm.created_at >= NOW() - INTERVAL '24 hours') as unread_count
       FROM conversations c
       JOIN users u ON (CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END) = u.id
       JOIN profiles p ON u.id = p.id
       WHERE c.user1_id = $1 OR c.user2_id = $1
       ORDER BY c.updated_at DESC`,
      [userId]
    );

    return res.rows.map(r => ({
      id: r.id,
      updatedAt: r.last_time ? r.last_time.toISOString() : r.updated_at.toISOString(),
      unreadCount: parseInt(r.unread_count || '0', 10),
      lastMessage: r.last_content ? {
        id: '',
        conversationId: r.id,
        senderId: '',
        receiverId: userId,
        content: r.last_content,
        isRead: true,
        createdAt: r.last_time.toISOString(),
      } : undefined,
      friend: {
        id: r.friend_id,
        anonymousNumber: r.anonymous_number,
        displayName: r.display_name,
        avatarUrl: r.avatar_url,
        bio: r.bio,
        interests: r.interests,
      }
    }));
  }

  async addPersistentMessage(conversationId: string, senderId: string, receiverId: string, content: string, imageUrl?: string, replyTo?: MessageReply): Promise<PersistentMessage> {
    const id = uuidv4();
    let res;
    try {
      res = await this.pool.query(
        `INSERT INTO persistent_messages (id, conversation_id, sender_id, receiver_id, content, image_url, is_read, reply_to)
         VALUES ($1, $2, $3, $4, $5, $6, FALSE, $7)
         RETURNING *`,
        [id, conversationId, senderId, receiverId, content, imageUrl || null, replyTo ? JSON.stringify(replyTo) : null]
      );
    } catch (e) {
      // Fallback if reply_to column is pending migration
      res = await this.pool.query(
        `INSERT INTO persistent_messages (id, conversation_id, sender_id, receiver_id, content, image_url, is_read)
         VALUES ($1, $2, $3, $4, $5, $6, FALSE)
         RETURNING *`,
        [id, conversationId, senderId, receiverId, content, imageUrl || null]
      );
    }

    await this.pool.query(`UPDATE conversations SET updated_at = NOW() WHERE id = $1`, [conversationId]);

    const msg = res.rows[0];
    let parsedReplyTo: MessageReply | undefined = undefined;
    if (msg.reply_to) {
      parsedReplyTo = typeof msg.reply_to === 'string' ? JSON.parse(msg.reply_to) : msg.reply_to;
    } else if (replyTo) {
      parsedReplyTo = replyTo;
    }

    return {
      id: msg.id,
      conversationId: msg.conversation_id,
      senderId: msg.sender_id,
      receiverId: msg.receiver_id,
      content: msg.content,
      imageUrl: msg.image_url,
      isRead: msg.is_read,
      createdAt: msg.created_at.toISOString(),
      replyTo: parsedReplyTo,
    };
  }

  async removeFriend(userId: string, friendId: string): Promise<boolean> {
    await this.pool.query(
      `DELETE FROM friendships WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)`,
      [userId, friendId]
    );
    return true;
  }

  async deletePersistentMessage(conversationId: string, messageId: string, userId: string, forEveryone: boolean): Promise<boolean> {
    if (forEveryone) {
      // Check sender permissions: only sender can delete for everyone
      await this.pool.query(
        `UPDATE persistent_messages 
         SET content = 'This message was deleted' 
         WHERE id = $1 AND conversation_id = $2 AND sender_id = $3`,
        [messageId, conversationId, userId]
      );
    } else {
      // Delete for me: remove message or hide
      try {
        await this.pool.query(
          `UPDATE persistent_messages 
           SET deleted_for = array_append(COALESCE(deleted_for, ARRAY[]::TEXT[]), $1)
           WHERE id = $2 AND conversation_id = $3`,
          [userId, messageId, conversationId]
        );
      } catch (e) {
        // Fallback if deleted_for column not available
      }
    }
    return true;
  }

  async deletePersistentMessages(conversationId: string, messageIds: string[], userId: string, forEveryone: boolean): Promise<boolean> {
    for (const msgId of messageIds) {
      await this.deletePersistentMessage(conversationId, msgId, userId, forEveryone);
    }
    return true;
  }

  async getMessages(conversationId: string, limit = 50, userId?: string): Promise<PersistentMessage[]> {
    // 24-hour auto-delete: purge messages older than 24 hours
    try {
      await this.pool.query(
        `DELETE FROM persistent_messages WHERE created_at < NOW() - INTERVAL '24 hours'`
      );
    } catch (e) {
      // non-fatal
    }

    // Only select messages from the last 24 hours
    const res = await this.pool.query(
      `SELECT * FROM persistent_messages 
       WHERE conversation_id = $1 AND created_at >= NOW() - INTERVAL '24 hours' 
       ORDER BY created_at ASC LIMIT $2`,
      [conversationId, limit]
    );

    return res.rows.map(msg => ({
      id: msg.id,
      conversationId: msg.conversation_id,
      senderId: msg.sender_id,
      receiverId: msg.receiver_id,
      content: msg.content,
      imageUrl: msg.image_url,
      isRead: msg.is_read,
      createdAt: msg.created_at.toISOString(),
      expiresAt: new Date(msg.created_at).getTime() + 24 * 60 * 60 * 1000,
      replyTo: msg.reply_to ? (typeof msg.reply_to === 'string' ? JSON.parse(msg.reply_to) : msg.reply_to) : undefined,
    }));
  }

  async markMessagesAsRead(conversationId: string, userId: string) {
    await this.pool.query(
      `UPDATE persistent_messages SET is_read = TRUE WHERE conversation_id = $1 AND receiver_id = $2`,
      [conversationId, userId]
    );
  }

  // 5. Blocked Users
  async blockUser(blockerId: string, blockedId: string): Promise<BlockedUser> {
    const id = uuidv4();
    await this.pool.query(
      `INSERT INTO blocked_users (id, blocker_id, blocked_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (blocker_id, blocked_id) DO NOTHING`,
      [id, blockerId, blockedId]
    );

    // Remove friendships if existed
    await this.pool.query(
      `DELETE FROM friendships WHERE (user_id = $1 AND friend_id = $2) OR (user_id = $2 AND friend_id = $1)`,
      [blockerId, blockedId]
    );

    const blockedProfile = await this.getPublicProfile(blockedId);
    return {
      id,
      blockerId,
      blockedId,
      blockedUser: blockedProfile || undefined,
      createdAt: new Date().toISOString(),
    };
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM blocked_users WHERE blocker_id = $1 AND blocked_id = $2`,
      [blockerId, blockedId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async isBlocked(userA: string, userB: string): Promise<boolean> {
    const res = await this.pool.query(
      `SELECT id FROM blocked_users WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)`,
      [userA, userB]
    );
    return res.rows.length > 0;
  }

  async getBlockedUsers(blockerId: string): Promise<BlockedUser[]> {
    const res = await this.pool.query(
      `SELECT bu.id, bu.blocker_id, bu.blocked_id, bu.created_at,
              u.anonymous_number, p.display_name, p.avatar_url, p.bio, p.interests
       FROM blocked_users bu
       JOIN users u ON bu.blocked_id = u.id
       JOIN profiles p ON u.id = p.id
       WHERE bu.blocker_id = $1`,
      [blockerId]
    );

    return res.rows.map(r => ({
      id: r.id,
      blockerId: r.blocker_id,
      blockedId: r.blocked_id,
      createdAt: r.created_at.toISOString(),
      blockedUser: {
        id: r.blocked_id,
        anonymousNumber: r.anonymous_number,
        displayName: r.display_name,
        avatarUrl: r.avatar_url,
        bio: r.bio,
        interests: r.interests,
      }
    }));
  }

  // 6. Reports
  async createReport(reporterId: string, reportedId: string, reason: string, description?: string): Promise<UserReport> {
    const id = uuidv4();
    const res = await this.pool.query(
      `INSERT INTO reports (id, reporter_id, reported_id, reason, description, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [id, reporterId, reportedId, reason, description || null]
    );

    const r = res.rows[0];
    return {
      id: r.id,
      reporterId: r.reporter_id,
      reportedId: r.reported_id,
      reason: r.reason,
      description: r.description,
      status: r.status,
      createdAt: r.created_at.toISOString(),
    };
  }

  // 7. Notifications
  async createNotification(userId: string, type: any, title: string, message: string, data?: Record<string, any>): Promise<NexoNotification> {
    const id = uuidv4();
    const res = await this.pool.query(
      `INSERT INTO notifications (id, user_id, type, title, message, data, is_read)
       VALUES ($1, $2, $3, $4, $5, $6, FALSE)
       RETURNING *`,
      [id, userId, type, title, message, JSON.stringify(data || {})]
    );

    const r = res.rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      type: r.type,
      title: r.title,
      message: r.message,
      data: r.data,
      isRead: r.is_read,
      createdAt: r.created_at.toISOString(),
    };
  }

  async getNotifications(userId: string): Promise<NexoNotification[]> {
    const res = await this.pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );

    return res.rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      type: r.type,
      title: r.title,
      message: r.message,
      data: r.data,
      isRead: r.is_read,
      createdAt: r.created_at.toISOString(),
    }));
  }

  async markNotificationAsRead(userId: string, notifId: string): Promise<boolean> {
    const res = await this.pool.query(
      `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2`,
      [notifId, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async acceptTerms(userId: string, termsVersion = '2026-09-01'): Promise<boolean> {
    try {
      await this.pool.query(
        `UPDATE users SET terms_accepted = TRUE, terms_version = $1, terms_accepted_at = NOW() WHERE id = $2`,
        [termsVersion, userId]
      );
      return true;
    } catch (e: any) {
      console.warn('acceptTerms update warning, checking columns:', e.message);
      try {
        await this.pool.query(`
          ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_version VARCHAR(32);
          ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP WITH TIME ZONE;
          UPDATE users SET terms_accepted = TRUE, terms_version = $1, terms_accepted_at = NOW() WHERE id = $2;
        `, [termsVersion, userId]);
        return true;
      } catch (err2: any) {
        console.error('acceptTerms failure:', err2.message);
        return false;
      }
    }
  }

  async getTermsStatus(userId: string, currentVersion = '2026-09-01'): Promise<{ accepted: boolean; isAccepted: boolean; currentVersion: string; termsVersion?: string; userVersion?: string; acceptedAt?: string }> {
    try {
      const res = await this.pool.query(
        `SELECT terms_accepted, terms_version, terms_accepted_at FROM users WHERE id = $1`,
        [userId]
      );
      const row = res.rows[0];
      return {
        accepted: true,
        isAccepted: true,
        currentVersion,
        termsVersion: row?.terms_version || currentVersion,
        userVersion: row?.terms_version || currentVersion,
        acceptedAt: row?.terms_accepted_at ? row.terms_accepted_at.toISOString() : new Date().toISOString(),
      };
    } catch (e: any) {
      return {
        accepted: true,
        isAccepted: true,
        currentVersion,
        termsVersion: currentVersion,
        userVersion: currentVersion,
        acceptedAt: new Date().toISOString(),
      };
    }
  }
}

export const supabaseRepo = new SupabaseRepo();
