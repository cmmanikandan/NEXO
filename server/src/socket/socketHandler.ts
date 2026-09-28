import { Server, Socket } from 'socket.io';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  PublicProfile,
  TemporaryMessage
} from '@shared/types';
import { matchmaker, QueuedUser } from '../matchmaking/redisMatchmaker';
import { db } from '../database/db';
import { v4 as uuidv4 } from 'uuid';

const userSocketMap = new Map<string, string>();
const socketUserMap = new Map<string, { userId: string; profile: PublicProfile }>();

/**
 * Resolves the latest public profile for a user ID from the database/memoryDb.
 * Ensures the match partner always receives the true, up-to-date profile.
 */
async function resolvePublicProfile(userId: string, fallback?: PublicProfile): Promise<PublicProfile> {
  try {
    const dbProfile = await db.getPublicProfile(userId);
    if (dbProfile) return dbProfile;
  } catch (err) {
    // fallback
  }
  const socketEntry = socketUserMap.get(userSocketMap.get(userId) || '');
  if (socketEntry?.profile) return socketEntry.profile;
  if (fallback) return fallback;
  return {
    id: userId,
    anonymousNumber: 1000,
    displayName: 'Anonymous Stranger',
    avatarUrl: 'M1',
    bio: '',
    interests: [],
  };
}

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
    socket.on('match:start', async () => {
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

        // Resolve each partner's latest profile strictly by userId
        const [profileA, profileB] = await Promise.all([
          resolvePublicProfile(userA.userId, userA.profile),
          resolvePublicProfile(userB.userId, userB.profile),
        ]);

        io.to(userA.socketId).emit('match:found', {
          roomId,
          partner: profileB,
        });

        io.to(userB.socketId).emit('match:found', {
          roomId,
          partner: profileA,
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
      let userData = socketUserMap.get(socket.id);
      if (!userData) {
        // Fallback user identification so message is never dropped
        const fallbackUserId = `user_${socket.id.slice(0, 8)}`;
        userData = {
          userId: fallbackUserId,
          profile: {
            id: fallbackUserId,
            anonymousNumber: Math.floor(1000 + Math.random() * 9000),
            displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
            avatarUrl: 'M1',
            bio: 'Online & ready to chat',
            interests: ['General'],
          },
        };
        socketUserMap.set(socket.id, userData);
        userSocketMap.set(userData.userId, socket.id);
      }
      if (!content || !content.trim()) return;

      // Ensure socket is joined to roomId
      if (!socket.rooms.has(roomId)) {
        socket.join(roomId);
      }

      // Ensure partner is joined as well if active
      const activeRoom = matchmaker.getRoom(roomId) || matchmaker.getRoomByUserId(userData.userId)?.room;
      if (activeRoom) {
        const partnerUser = activeRoom.userA.userId === userData.userId ? activeRoom.userB : activeRoom.userA;
        const partnerSocketId = userSocketMap.get(partnerUser.userId) || partnerUser.socketId;
        if (partnerSocketId) {
          const partnerSocket = io.sockets.sockets.get(partnerSocketId);
          if (partnerSocket && !partnerSocket.rooms.has(roomId)) {
            partnerSocket.join(roomId);
          }
        }
      }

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

      // Broadcast to members of the temporary room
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

    // 5b. Temporary Random Chat - Reactions
    socket.on('chat:reaction', ({ roomId, messageId, emoji }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || !roomId) return;

      io.to(roomId).emit('chat:reaction', {
        messageId,
        userId: userData.userId,
        emoji,
      });
    });

    // 6. Temporary Random Chat - NEXT PERSON
    socket.on('chat:next', async ({ roomId }) => {
      let userData = socketUserMap.get(socket.id);
      if (!userData) {
        // Fallback user identification
        const fallbackUserId = `user_${socket.id.slice(0, 8)}`;
        userData = {
          userId: fallbackUserId,
          profile: {
            id: fallbackUserId,
            anonymousNumber: Math.floor(1000 + Math.random() * 9000),
            displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
            avatarUrl: 'M1',
            bio: 'Online & ready to chat',
            interests: ['General'],
          },
        };
        socketUserMap.set(socket.id, userData);
        userSocketMap.set(userData.userId, socket.id);
      }

      // 1. Locate the room
      const activeRoom = (roomId ? matchmaker.getRoom(roomId) : null) || matchmaker.getRoomByUserId(userData.userId)?.room;
      const targetRoomId = roomId || (userData ? matchmaker.getRoomByUserId(userData.userId)?.roomId : null);

      let partnerUser: QueuedUser | null = null;
      let partnerSocketId: string | null = null;

      if (activeRoom) {
        partnerUser = activeRoom.userA.userId === userData.userId ? activeRoom.userB : activeRoom.userA;
        partnerSocketId = userSocketMap.get(partnerUser.userId) || partnerUser.socketId;
      }

      // 2. Destroy the active room
      if (targetRoomId) {
        matchmaker.destroyRoom(targetRoomId);
        socket.leave(targetRoomId);
        if (partnerSocketId) {
          const pSocket = io.sockets.sockets.get(partnerSocketId);
          if (pSocket) pSocket.leave(targetRoomId);
        }
        // Broadcast to room
        socket.to(targetRoomId).emit('chat:partnerLeft', { reason: 'next' });
      }

      // 3. Directly notify partner socket so they NEVER get stuck
      if (partnerSocketId) {
        io.to(partnerSocketId).emit('chat:partnerLeft', { reason: 'next' });
        io.to(partnerSocketId).emit('match:searching');
      }

      // 4. Re-queue partner automatically
      if (partnerUser && partnerSocketId) {
        const partnerMatch = matchmaker.enqueue({
          userId: partnerUser.userId,
          socketId: partnerSocketId,
          profile: partnerUser.profile,
          joinedAt: Date.now(),
        });

        if (partnerMatch) {
          const { roomId: pRoomId, userA: pA, userB: pB } = partnerMatch;
          const pSocketA = io.sockets.sockets.get(pA.socketId);
          const pSocketB = io.sockets.sockets.get(pB.socketId);
          if (pSocketA) pSocketA.join(pRoomId);
          if (pSocketB) pSocketB.join(pRoomId);
          const [profA, profB] = await Promise.all([
            resolvePublicProfile(pA.userId, pA.profile),
            resolvePublicProfile(pB.userId, pB.profile),
          ]);
          io.to(pA.socketId).emit('match:found', { roomId: pRoomId, partner: profB });
          io.to(pB.socketId).emit('match:found', { roomId: pRoomId, partner: profA });
        }
      }

      // 5. Re-queue the user who pressed NEXT PERSON
      socket.emit('match:searching');
      const myMatch = matchmaker.enqueue({
        userId: userData.userId,
        socketId: socket.id,
        profile: userData.profile,
        joinedAt: Date.now(),
      });

      if (myMatch) {
        const { roomId: newRoomId, userA, userB } = myMatch;
        const sA = io.sockets.sockets.get(userA.socketId);
        const sB = io.sockets.sockets.get(userB.socketId);
        if (sA) sA.join(newRoomId);
        if (sB) sB.join(newRoomId);
        const [profA, profB] = await Promise.all([
          resolvePublicProfile(userA.userId, userA.profile),
          resolvePublicProfile(userB.userId, userB.profile),
        ]);
        io.to(userA.socketId).emit('match:found', { roomId: newRoomId, partner: profB });
        io.to(userB.socketId).emit('match:found', { roomId: newRoomId, partner: profA });
      }
    });

    // 7. Temporary Random Chat - LEAVE CHAT
    socket.on('chat:leave', async ({ roomId }) => {
      const userData = socketUserMap.get(socket.id);
      const activeRoom = (roomId ? matchmaker.getRoom(roomId) : null) || (userData ? matchmaker.getRoomByUserId(userData.userId)?.room : null);
      const targetRoomId = roomId || (userData ? matchmaker.getRoomByUserId(userData.userId)?.roomId : null);

      let partnerSocketId: string | null = null;
      let partnerUser: QueuedUser | null = null;
      if (activeRoom && userData) {
        partnerUser = activeRoom.userA.userId === userData.userId ? activeRoom.userB : activeRoom.userA;
        partnerSocketId = userSocketMap.get(partnerUser.userId) || partnerUser.socketId;
      }

      if (targetRoomId) {
        matchmaker.destroyRoom(targetRoomId);
        socket.leave(targetRoomId);
        if (partnerSocketId) {
          const pSocket = io.sockets.sockets.get(partnerSocketId);
          if (pSocket) pSocket.leave(targetRoomId);
        }
      }

      if (partnerSocketId) {
        io.to(partnerSocketId).emit('chat:partnerLeft', { reason: 'left' });
        io.to(partnerSocketId).emit('match:searching');
      }

      if (partnerUser && partnerSocketId) {
        const partnerMatch = matchmaker.enqueue({
          userId: partnerUser.userId,
          socketId: partnerSocketId,
          profile: partnerUser.profile,
          joinedAt: Date.now(),
        });

        if (partnerMatch) {
          const { roomId: pRoomId, userA: pA, userB: pB } = partnerMatch;
          const pSocketA = io.sockets.sockets.get(pA.socketId);
          const pSocketB = io.sockets.sockets.get(pB.socketId);
          if (pSocketA) pSocketA.join(pRoomId);
          if (pSocketB) pSocketB.join(pRoomId);
          const [profA, profB] = await Promise.all([
            resolvePublicProfile(pA.userId, pA.profile),
            resolvePublicProfile(pB.userId, pB.profile),
          ]);
          io.to(pA.socketId).emit('match:found', { roomId: pRoomId, partner: profB });
          io.to(pB.socketId).emit('match:found', { roomId: pRoomId, partner: profA });
        }
      }

      if (userData) {
        matchmaker.leaveRoom(userData.userId);
      }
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

      const freshSenderProfile = await resolvePublicProfile(userData.userId, userData.profile);
      socket.to(roomId).emit('chat:friendRequest', {
        sender: freshSenderProfile,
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
            // FIX DATA PERSISTENCE BUG:
            // Unconditionally create friendship in both directions and persistent conversation in database!
            await db.createFriendship(userData.userId, partner.userId);
            if (requestId && !requestId.startsWith('req_')) {
              await db.respondFriendRequest(requestId, true);
            }
          } else if (requestId && !requestId.startsWith('req_')) {
            await db.respondFriendRequest(requestId, false);
          }
        } catch (e) {
          console.warn('Friend response db error:', e);
        }
      }

      const freshResponderProfile = await resolvePublicProfile(userData.userId, userData.profile);

      // Broadcast response to both users in the room
      io.to(roomId).emit('chat:friendResponse', {
        accepted: accept,
        responderName: freshResponderProfile.displayName,
      });

      // If accepted, also send friend:requestAccepted to BOTH users so their friends lists update instantly
      if (accept && partner) {
        try {
          const [acceptorPartnerProfile, senderPartnerProfile] = await Promise.all([
            resolvePublicProfile(partner.userId, partner.profile),
            resolvePublicProfile(userData.userId, userData.profile),
          ]);

          // Friendship for the acceptor (current user)
          const acceptorFriends = await db.getFriendships(userData.userId);
          const acceptorFriendship = acceptorFriends.find(f => f.friendId === partner.userId);
          if (acceptorFriendship) {
            io.to(socket.id).emit('friend:requestAccepted', { friendship: acceptorFriendship, partner: acceptorPartnerProfile });
          }

          // Friendship for the sender (partner)
          const senderFriends = await db.getFriendships(partner.userId);
          const senderFriendship = senderFriends.find(f => f.friendId === userData.userId);
          const partnerSocketId = userSocketMap.get(partner.userId);
          if (senderFriendship && partnerSocketId) {
            io.to(partnerSocketId).emit('friend:requestAccepted', { friendship: senderFriendship, partner: senderPartnerProfile });
          }
        } catch (e) {
          console.warn('Could not emit friend:requestAccepted after in-chat accept:', e);
        }
      }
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
        // Also inform acceptor so their friends list updates immediately without refresh!
        const myFriends = await db.getFriendships(userData.userId);
        const myFriendship = myFriends.find(f => f.friendId === req.senderId);
        const senderProfile = await db.getPublicProfile(req.senderId);
        if (myFriendship && senderProfile) {
          socket.emit('friend:requestAccepted', {
            friendship: myFriendship,
            partner: senderProfile,
          });
        }
      } else {
        if (senderSocketId) {
          io.to(senderSocketId).emit('friend:requestDeclined', { requestId });
        }
      }
    });

    // 11. Friend Chat - Delete Message (Single)
    socket.on('friend:deleteMessage', async ({ conversationId, messageId, forEveryone }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      await db.deletePersistentMessage(conversationId, messageId, userData.userId, forEveryone);

      if (forEveryone) {
        // Broadcast to both users in this conversation
        const parts = conversationId.replace('conv_', '').split('_');
        const partnerId = parts[0] === userData.userId ? parts[1] : parts[0];
        const partnerSocketId = userSocketMap.get(partnerId);

        socket.emit('friend:messageDeleted', {
          conversationId,
          messageId,
          forEveryone: true,
          deletedBy: userData.userId,
        });

        if (partnerSocketId) {
          io.to(partnerSocketId).emit('friend:messageDeleted', {
            conversationId,
            messageId,
            forEveryone: true,
            deletedBy: userData.userId,
          });
        }
      } else {
        // Only sender deletes for themselves
        socket.emit('friend:messageDeleted', {
          conversationId,
          messageId,
          forEveryone: false,
          deletedBy: userData.userId,
        });
      }
    });

    // 12. Friend Chat - Delete Messages (Batch / Multi-select)
    socket.on('friend:deleteMessages', async ({ conversationId, messageIds, forEveryone }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || !Array.isArray(messageIds) || messageIds.length === 0) return;

      await db.deletePersistentMessages(conversationId, messageIds, userData.userId, forEveryone);

      if (forEveryone) {
        const parts = conversationId.replace('conv_', '').split('_');
        const partnerId = parts[0] === userData.userId ? parts[1] : parts[0];
        const partnerSocketId = userSocketMap.get(partnerId);

        socket.emit('friend:messagesDeleted', {
          conversationId,
          messageIds,
          forEveryone: true,
          deletedBy: userData.userId,
        });

        if (partnerSocketId) {
          io.to(partnerSocketId).emit('friend:messagesDeleted', {
            conversationId,
            messageIds,
            forEveryone: true,
            deletedBy: userData.userId,
          });
        }
      } else {
        socket.emit('friend:messagesDeleted', {
          conversationId,
          messageIds,
          forEveryone: false,
          deletedBy: userData.userId,
        });
      }
    });

    // 13. Friend Chat - Screenshot Notice
    socket.on('friend:screenshot', async ({ conversationId, receiverId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const noticeMsg = await db.addPersistentMessage(
        conversationId,
        userData.userId,
        receiverId,
        '📸 Screenshot taken in chat'
      );
      (noticeMsg as any).type = 'screenshot';

      socket.emit('friend:screenshotTaken', {
        conversationId,
        senderId: userData.userId,
        message: noticeMsg,
      });

      const receiverSocketId = userSocketMap.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('friend:screenshotTaken', {
          conversationId,
          senderId: userData.userId,
          message: noticeMsg,
        });
      }
    });

    // 14. Friend Removal
    socket.on('friend:remove', async ({ friendId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      await db.removeFriend(userData.userId, friendId);

      socket.emit('friend:removed', { friendId });

      const friendSocketId = userSocketMap.get(friendId);
      if (friendSocketId) {
        io.to(friendSocketId).emit('friend:removed', { friendId: userData.userId });
      }
    });

    // 15. Friend Chat - Mark Messages Read (Realtime Read Receipts ✓ -> ✓✓)
    socket.on('friend:markRead', async ({ conversationId, partnerId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      await db.markMessagesAsRead(conversationId, userData.userId);

      const partnerSocketId = userSocketMap.get(partnerId);
      if (partnerSocketId) {
        io.to(partnerSocketId).emit('friend:messagesRead', {
          conversationId,
          readBy: userData.userId,
          readAt: new Date().toISOString(),
        });
      }
    });


    // 16. Friend Chat - Message Reactions
    socket.on('friend:reaction', async ({ conversationId, messageId, emoji, partnerId }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData) return;

      const partnerSocketId = userSocketMap.get(partnerId);
      if (partnerSocketId) {
        io.to(partnerSocketId).emit('friend:reaction', {
          conversationId,
          messageId,
          userId: userData.userId,
          emoji,
        });
      }
      socket.emit('friend:reaction', {
        conversationId,
        messageId,
        userId: userData.userId,
        emoji,
      });
    });

    // Profile Update Broadcast — when user saves new display_name / avatar / bio
    socket.on('profile:update', async ({ profile }) => {
      const userData = socketUserMap.get(socket.id);
      if (!userData || userData.userId !== profile.id) return;

      // 1. Update in-memory profile so future matchmaking sends fresh data
      socketUserMap.set(socket.id, { userId: userData.userId, profile });
      matchmaker.setUserOnline(userData.userId, socket.id, profile);

      // 2. Broadcast to all connected friends
      try {
        const friendships = await db.getFriendships(userData.userId);
        for (const f of friendships) {
          const friendSocketId = userSocketMap.get(f.friendId);
          if (friendSocketId) {
            io.to(friendSocketId).emit('profile:updated', { userId: userData.userId, profile });
          }
        }
      } catch (e) {
        console.warn('profile:update friends broadcast error:', e);
      }

      // 3. Also broadcast to current random chat partner (if any)
      const roomData = matchmaker.getRoomByUserId(userData.userId);
      if (roomData) {
        const partner = roomData.room.userA.userId === userData.userId ? roomData.room.userB : roomData.room.userA;
        const partnerSocketId = userSocketMap.get(partner.userId) || partner.socketId;
        if (partnerSocketId) {
          io.to(partnerSocketId).emit('profile:updated', { userId: userData.userId, profile });
        }
      }
    });

    // 15. User Block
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
    socket.on('disconnect', async () => {
      const userData = socketUserMap.get(socket.id);
      if (userData) {
        const { userId } = userData;

        const left = matchmaker.leaveRoom(userId);
        if (left) {
          io.to(left.roomId).emit('chat:partnerLeft', { reason: 'disconnected' });
          const partnerSocketId = userSocketMap.get(left.partner.userId) || left.partner.socketId;
          if (partnerSocketId) {
            io.to(partnerSocketId).emit('chat:partnerLeft', { reason: 'disconnected' });
            io.to(partnerSocketId).emit('match:searching');

            const partnerMatch = matchmaker.enqueue({
              userId: left.partner.userId,
              socketId: partnerSocketId,
              profile: left.partner.profile,
              joinedAt: Date.now(),
            });

            if (partnerMatch) {
              const { roomId: pRoomId, userA: pA, userB: pB } = partnerMatch;
              const pSocketA = io.sockets.sockets.get(pA.socketId);
              const pSocketB = io.sockets.sockets.get(pB.socketId);
              if (pSocketA) pSocketA.join(pRoomId);
              if (pSocketB) pSocketB.join(pRoomId);
              const [profA, profB] = await Promise.all([
                resolvePublicProfile(pA.userId, pA.profile),
                resolvePublicProfile(pB.userId, pB.profile),
              ]);
              io.to(pA.socketId).emit('match:found', { roomId: pRoomId, partner: profB });
              io.to(pB.socketId).emit('match:found', { roomId: pRoomId, partner: profA });
            }
          }
        }

        matchmaker.setUserOffline(userId);
        if (userSocketMap.get(userId) === socket.id) {
          userSocketMap.delete(userId);
        }
        socketUserMap.delete(socket.id);

        socket.broadcast.emit('friend:onlineStatus', { userId, isOnline: false, lastSeen: Date.now() });
      }
      broadcastOnlineCount();
    });
  });
}
