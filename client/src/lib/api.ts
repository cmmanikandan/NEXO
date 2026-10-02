import {
  UserProfile,
  Friendship,
  FriendRequest,
  Conversation,
  PersistentMessage,
  BlockedUser,
  NexoNotification,
  TermsAcceptanceInfo,
} from '@shared/types';

const getBackendUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return 'https://nexo-l96j.onrender.com';
  }
  return 'http://localhost:5000';
};

const API_BASE_URL = getBackendUrl();

// Early background ping to pre-warm cold Render instance
export function wakeUpServer(): void {
  try {
    if (typeof window !== 'undefined') {
      fetch(`${API_BASE_URL}/health`, { mode: 'no-cors' }).catch(() => {});
    }
  } catch {
    // ignore
  }
}
wakeUpServer();

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(endpoint: string, options: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
    const { timeoutMs = 8000, ...fetchOptions } = options;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(errorBody.error || `HTTP error ${response.status}`);
      }

      return await response.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error(`Request timeout (${timeoutMs}ms) for ${endpoint}`);
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Profile
  async getProfile(timeoutMs: number = 3500): Promise<{ profile: UserProfile }> {
    return this.request('/api/profile', { timeoutMs });
  }

  async updateProfile(data: Partial<Pick<UserProfile, 'displayName' | 'avatarUrl' | 'bio' | 'interests'>>): Promise<{ profile: UserProfile }> {
    return this.request('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getPublicProfile(userId: string): Promise<{ profile: UserProfile }> {
    return this.request(`/api/profile/${userId}`);
  }

  // Friends & Requests
  async getFriends(): Promise<{ friends: Friendship[] }> {
    return this.request('/api/friends');
  }

  async getFriendRequests(): Promise<{ requests: FriendRequest[] }> {
    return this.request('/api/friend-requests');
  }

  async sendFriendRequest(targetUserId: string): Promise<{ request: FriendRequest }> {
    return this.request('/api/friend-requests', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    });
  }

  async acceptFriendRequest(requestId: string): Promise<{ success: boolean; request: FriendRequest }> {
    return this.request(`/api/friend-requests/${requestId}/accept`, {
      method: 'POST',
    });
  }

  async declineFriendRequest(requestId: string): Promise<{ success: boolean; request: FriendRequest }> {
    return this.request(`/api/friend-requests/${requestId}/decline`, {
      method: 'POST',
    });
  }

  // Persistent Chats
  async getConversations(): Promise<{ conversations: Conversation[] }> {
    return this.request('/api/chats');
  }

  async getMessages(conversationId: string): Promise<{ messages: PersistentMessage[] }> {
    return this.request(`/api/chats/${conversationId}/messages`);
  }

  async sendPersistentMessage(receiverId: string, content: string): Promise<{ message: PersistentMessage }> {
    const convId = 'auto';
    return this.request(`/api/chats/${convId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ receiverId, content }),
    });
  }

  async markMessagesAsRead(conversationId: string): Promise<{ success: boolean }> {
    return this.request(`/api/chats/${conversationId}/read`, {
      method: 'POST',
    });
  }


  // Safety: Block & Report
  async getBlockedUsers(): Promise<{ blockedUsers: BlockedUser[] }> {
    return this.request('/api/block');
  }

  async blockUser(targetUserId: string, currentRoomId?: string): Promise<{ success: boolean }> {
    return this.request('/api/block', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, currentRoomId }),
    });
  }

  async unblockUser(targetUserId: string): Promise<{ success: boolean }> {
    return this.request(`/api/block/${targetUserId}`, {
      method: 'DELETE',
    });
  }

  async reportUser(targetUserId: string, reason: string, description?: string): Promise<{ success: boolean }> {
    return this.request('/api/report', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, reason, description }),
    });
  }

  // Notifications
  async getNotifications(): Promise<{ notifications: NexoNotification[] }> {
    return this.request('/api/notifications');
  }

  async markNotificationRead(id: string): Promise<{ success: boolean }> {
    return this.request(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  // Friends management
  async removeFriend(friendId: string): Promise<{ success: boolean }> {
    return this.request(`/api/friends/${friendId}`, {
      method: 'DELETE',
    });
  }

  // Message deletion
  async deleteMessage(conversationId: string, messageId: string, forEveryone = false): Promise<{ success: boolean }> {
    return this.request(`/api/chats/${conversationId}/messages/${messageId}`, {
      method: 'DELETE',
      body: JSON.stringify({ forEveryone }),
    });
  }

  async deleteMessages(conversationId: string, messageIds: string[], forEveryone = false): Promise<{ success: boolean; deletedCount: number }> {
    return this.request(`/api/chats/${conversationId}/messages/batch-delete`, {
      method: 'POST',
      body: JSON.stringify({ messageIds, forEveryone }),
    });
  }

  // Terms & Safety
  async getTermsStatus(): Promise<TermsAcceptanceInfo> {
    return this.request('/api/terms/status');
  }

  async acceptTerms(termsVersion?: string): Promise<{ success: boolean; termsVersion: string; acceptedAt: string }> {
    return this.request('/api/terms/accept', {
      method: 'POST',
      body: JSON.stringify({ termsVersion }),
    });
  }
}

export const api = new ApiClient();
