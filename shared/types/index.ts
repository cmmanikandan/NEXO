// NEXO Shared Types & Interfaces

export type UserStatus = 'online' | 'offline' | 'matching' | 'in_chat';

export interface UserProfile {
  id: string; // Internal UUID
  firebaseUid?: string; // Private, never exposed to other users
  anonymousNumber: number; // e.g. 4821
  displayName: string; // e.g. "Anonymous #4821"
  avatarUrl: string; // Predefined SVG/vector avatar path or ID
  bio: string; // Short bio
  interests: string[]; // List of interest tags (e.g. ['Gaming', 'Music'])
  termsAccepted?: boolean;
  termsVersion?: string;
  termsAcceptedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TermsAcceptanceInfo {
  accepted: boolean;
  isAccepted: boolean;
  termsVersion: string | null;
  currentVersion: string;
  userVersion?: string;
  acceptedAt?: string | null;
  requiresUpdate?: boolean;
}

export type PublicProfile = Pick<UserProfile, 'id' | 'anonymousNumber' | 'displayName' | 'avatarUrl' | 'bio' | 'interests'>;

export interface Friendship {
  id: string;
  userId: string;
  friendId: string;
  friend: PublicProfile;
  status: 'active' | 'blocked';
  createdAt: string;
  lastMessage?: PersistentMessage;
  unreadCount?: number;
  isOnline?: boolean;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  sender?: PublicProfile;
  receiver?: PublicProfile;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface MessageReply {
  id: string;
  senderName: string;
  content: string;
}

// Temporary Random Chat Message (NEVER saved to permanent DB)
export interface TemporaryMessage {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  timestamp: number;
  replyTo?: MessageReply;
  reactions?: Record<string, string>; // userId -> emoji
}


// Persistent Friend Chat Message (Saved to Supabase DB & Firestore)
export interface PersistentMessage {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  imageUrl?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  expiresAt?: number;
  deleted?: boolean;
  deletedFor?: string[]; // Array of user IDs who deleted message for themselves
  deletedForEveryone?: boolean;
  type?: 'text' | 'screenshot' | 'system';
  replyTo?: MessageReply;
  status?: 'sending' | 'sent' | 'delivered' | 'failed';
  reactions?: Record<string, string>; // userId -> emoji
}

export interface Conversation {
  id: string;
  friend: PublicProfile;
  lastMessage?: PersistentMessage;
  unreadCount: number;
  updatedAt: string;
}

export interface BlockedUser {
  id: string;
  blockerId: string;
  blockedId: string;
  blockedUser?: PublicProfile;
  createdAt: string;
}

export type ReportReason =
  | 'harassment'
  | 'spam'
  | 'scam'
  | 'inappropriate_content'
  | 'threatening'
  | 'hate_speech'
  | 'sexual_content'
  | 'fake_profile'
  | 'other';

export interface UserReport {
  id: string;
  reporterId: string;
  reportedId: string;
  messageId?: string;
  conversationId?: string;
  reason: ReportReason;
  description?: string;
  createdAt: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
}

export interface NexoNotification {
  id: string;
  userId: string;
  type: 'friend_request' | 'friend_accepted' | 'friend_message' | 'match_found';
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
}

export interface OnlineStats {
  totalOnline: number;
  inChat: number;
  matching: number;
}

// Socket.IO Events Specification
export interface ServerToClientEvents {
  // Connection / Presence
  'user:onlineCount': (stats: { count: number }) => void;

  // Matchmaking
  'match:searching': () => void;
  'match:found': (data: { roomId: string; partner: PublicProfile }) => void;
  'match:cancelled': () => void;
  'match:error': (error: { message: string; requiresTerms?: boolean }) => void;

  // Temporary Random Chat
  'chat:message': (message: TemporaryMessage) => void;
  'chat:typing': (data: { senderId: string; isTyping: boolean }) => void;
  'chat:partnerLeft': (data: { reason: 'next' | 'disconnected' | 'left' }) => void;
  'chat:friendRequest': (data: { sender: PublicProfile; requestId: string }) => void;
  'chat:friendResponse': (data: { accepted: boolean; responderName: string }) => void;
  'chat:reaction': (data: { messageId: string; userId: string; emoji: string }) => void;

  // Friend persistent Chat
  'friend:message': (message: PersistentMessage) => void;
  'friend:messagesRead': (data: { conversationId: string; readBy: string; readAt: string }) => void;
  'friend:reaction': (data: { conversationId: string; messageId: string; userId: string; emoji: string }) => void;
  'friend:messageDeleted': (data: { conversationId: string; messageId: string; forEveryone: boolean; deletedBy: string }) => void;
  'friend:messagesDeleted': (data: { conversationId: string; messageIds: string[]; forEveryone: boolean; deletedBy: string }) => void;
  'friend:screenshotTaken': (data: { conversationId: string; senderId: string; message: PersistentMessage }) => void;
  'friend:typing': (data: { senderId: string; conversationId: string; isTyping: boolean }) => void;
  'friend:onlineStatus': (data: { userId: string; isOnline: boolean; lastSeen?: number }) => void;
  'friend:removed': (data: { friendId: string }) => void;

  // Profile sync
  'profile:updated': (data: { userId: string; profile: PublicProfile }) => void;

  // Friend Requests
  'friend:requestReceived': (request: FriendRequest) => void;
  'friend:requestAccepted': (data: { friendship: Friendship; partner: PublicProfile }) => void;
  'friend:requestDeclined': (data: { requestId: string }) => void;

  // General Notification
  'notification:new': (notification: NexoNotification) => void;
}

export interface ClientToServerEvents {
  // Auth & Connection Handshake
  'user:init': (data: { token?: string; userProfile: PublicProfile }) => void;

  // Matchmaking
  'match:start': () => void;
  'match:cancel': () => void;

  // Temporary Random Chat
  'chat:send': (data: { roomId: string; content: string; replyTo?: MessageReply }) => void;
  'chat:typing': (data: { roomId: string; isTyping: boolean }) => void;
  'chat:next': (data: { roomId: string }) => void;
  'chat:leave': (data: { roomId: string }) => void;
  'chat:friendRequest': (data: { roomId: string }) => void;
  'chat:friendResponse': (data: { roomId: string; accept: boolean; requestId?: string }) => void;
  'chat:reaction': (data: { roomId: string; messageId: string; emoji: string }) => void;


  // Friend Real-Time Chat
  'friend:send': (data: { receiverId: string; content: string; conversationId?: string; replyTo?: MessageReply }) => void;
  'friend:typing': (data: { receiverId: string; conversationId: string; isTyping: boolean }) => void;
  'friend:deleteMessage': (data: { conversationId: string; messageId: string; forEveryone: boolean }) => void;
  'friend:deleteMessages': (data: { conversationId: string; messageIds: string[]; forEveryone: boolean }) => void;
  'friend:screenshot': (data: { conversationId: string; receiverId: string }) => void;
  'friend:remove': (data: { friendId: string }) => void;
  'friend:markRead': (data: { conversationId: string; partnerId: string }) => void;
  'friend:reaction': (data: { conversationId: string; messageId: string; emoji: string; partnerId?: string }) => void;

  // Friend Requests (in-chat or outside)
  'friend:sendRequest': (data: { targetUserId: string }) => void;
  'friend:respondRequest': (data: { requestId: string; accept: boolean }) => void;

  // Profile update broadcast
  'profile:update': (data: { profile: PublicProfile }) => void;

  // Blocking / Reporting real-time trigger
  'user:block': (data: { targetUserId: string; currentRoomId?: string }) => void;
}
