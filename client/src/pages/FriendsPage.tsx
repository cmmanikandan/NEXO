import React, { useState, useEffect } from 'react';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';
import { Users, UserPlus, MessageSquare, Check, X, Sparkles } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { Friendship } from '@shared/types';

interface FriendsPageProps {
  onOpenFriendChat: (friendship: Friendship) => void;
  onStartRandomChat: () => void;
}

export const FriendsPage: React.FC<FriendsPageProps> = ({
  onOpenFriendChat,
  onStartRandomChat,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const {
    friends,
    requests,
    fetchFriends,
    fetchRequests,
    acceptRequest,
    declineRequest,
    isLoadingFriends,
  } = useFriendsStore();

  useEffect(() => {
    fetchFriends();
    fetchRequests();
  }, [fetchFriends, fetchRequests]);

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17131A] dark:text-white">
            My Friends
          </h1>
          <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
            People you connected with and chose to keep in touch
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-purple-100/60 dark:bg-purple-950/40 rounded-2xl mb-6">
        <button
          onClick={() => setActiveTab('friends')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'friends'
              ? 'bg-white dark:bg-[#18121C] text-[#5B1B66] dark:text-white shadow-sm'
              : 'text-[#74707A] dark:text-[#AAA3B0] hover:text-black dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Friends</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-200/50 dark:bg-purple-900/40">
            {friends.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'requests'
              ? 'bg-white dark:bg-[#18121C] text-[#5B1B66] dark:text-white shadow-sm'
              : 'text-[#74707A] dark:text-[#AAA3B0] hover:text-black dark:hover:text-white'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Requests</span>
          {requests.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#EF4444] text-white font-bold">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      {/* Friends List Tab */}
      {activeTab === 'friends' && (
        <div className="space-y-3">
          {friends.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No friends yet."
              description="Meet someone through random chat and keep the conversation going by sending a friend request."
              actionText="START RANDOM CHAT"
              onAction={onStartRandomChat}
            />
          ) : (
            friends.map((f) => {
              const isOnline = f.isOnline ?? true;
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800">
                      {renderAvatar(f.friend.avatarUrl, 'w-full h-full')}
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#18121C] ${
                          isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
                        }`}
                      />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#17131A] dark:text-white">
                        {f.friend.displayName}
                      </h3>
                      <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
                        {isOnline ? (
                          <span className="text-[#20C997] font-medium">● Online</span>
                        ) : (
                          'Last seen recently'
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenFriendChat(f)}
                    className="px-4 py-2 rounded-nexo-btn bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-[#5B1B66] hover:text-white dark:hover:bg-[#8B3FA3] text-xs font-bold transition-all flex items-center gap-1.5 btn-press"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Requests Tab */}
      {activeTab === 'requests' && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <EmptyState
              icon={UserPlus}
              title="No pending requests"
              description="When strangers send you a friend request during random chat, they will show up here."
            />
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800">
                    {renderAvatar(req.sender?.avatarUrl || 'avatar-1', 'w-full h-full')}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#17131A] dark:text-white">
                      {req.sender?.displayName || 'Anonymous Stranger'}
                    </h3>
                    <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                      Wants to be friends
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => acceptRequest(req.id)}
                    className="p-2.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-colors shadow-sm"
                    title="Accept"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => declineRequest(req.id)}
                    className="p-2.5 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                    title="Decline"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
