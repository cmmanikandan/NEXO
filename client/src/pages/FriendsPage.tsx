import React, { useState, useEffect } from 'react';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';
import { Users, UserPlus, MessageSquare, Check, X, MoreVertical, Trash2, Ban } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { useAuthStore } from '../store/useAuthStore';
import { Friendship } from '@shared/types';
import { formatLastSeen } from '../lib/utils';
import { nexoToast } from '../lib/toast';

interface FriendsPageProps {
  onOpenFriendChat: (friendship: Friendship) => void;
  onStartRandomChat: () => void;
}

export const FriendsPage: React.FC<FriendsPageProps> = ({
  onOpenFriendChat,
  onStartRandomChat,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [activeMenuFriendId, setActiveMenuFriendId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'remove' | 'block';
    friendship: Friendship;
  } | null>(null);

  const currentUser = useAuthStore((state) => state.user);
  const {
    friends,
    requests,
    friendPresenceMap,
    subscribeToFriends,
    subscribeToRequests,
    watchFriendPresence,
    acceptRequest,
    declineRequest,
    removeFriend,
    blockFriend,
  } = useFriendsStore();

  // 1. Subscribe to Realtime Friends and Requests
  useEffect(() => {
    if (!currentUser?.id) return;
    const unsubFriends = subscribeToFriends(currentUser.id);
    const unsubRequests = subscribeToRequests(currentUser.id);

    return () => {
      unsubFriends();
      unsubRequests();
    };
  }, [currentUser?.id, subscribeToFriends, subscribeToRequests]);

  // 2. Watch presence for all active friends
  useEffect(() => {
    if (!friends.length) return;
    const cleanups = friends.map((f) => watchFriendPresence(f.friendId));
    return () => {
      cleanups.forEach((cleanup) => cleanup && cleanup());
    };
  }, [friends, watchFriendPresence]);

  const handleAccept = async (requestId: string, senderName?: string) => {
    const success = await acceptRequest(requestId);
    if (success) {
      nexoToast.requestAccepted(senderName || 'Friend');
    }
  };

  const handleDecline = async (requestId: string) => {
    await declineRequest(requestId);
    nexoToast.show('Friend request declined');
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, friendship } = confirmAction;

    if (type === 'remove') {
      const ok = await removeFriend(friendship.friendId);
      if (ok) {
        nexoToast.show(`Removed ${friendship.friend.displayName} from friends`);
      }
    } else if (type === 'block') {
      const ok = await blockFriend(friendship.friendId);
      if (ok) {
        nexoToast.show(`Blocked ${friendship.friend.displayName}`);
      }
    }

    setConfirmAction(null);
    setActiveMenuFriendId(null);
  };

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
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-200/50 dark:bg-purple-900/40 font-semibold">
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
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#EF4444] text-white font-bold animate-pulse">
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
              const presence = friendPresenceMap[f.friendId];
              const isOnline = presence?.isOnline ?? (f.isOnline ?? false);
              const lastSeenText = isOnline
                ? '● Online'
                : formatLastSeen(presence?.lastSeen);

              const isMenuOpen = activeMenuFriendId === f.friendId;

              return (
                <div
                  key={f.id}
                  className="relative flex items-center justify-between p-3.5 sm:p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div
                    onClick={() => onOpenFriendChat(f)}
                    className="flex items-center gap-3.5 flex-1 cursor-pointer min-w-0"
                  >
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shrink-0">
                      {renderAvatar(f.friend.avatarUrl, 'w-full h-full')}
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#18121C] ${
                          isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
                        }`}
                      />
                    </div>
                    <div className="truncate pr-2">
                      <h3 className="text-sm font-bold text-[#17131A] dark:text-white truncate">
                        {f.friend.displayName}
                      </h3>
                      <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] flex items-center gap-1">
                        <span className={isOnline ? 'text-[#20C997] font-medium' : ''}>
                          {lastSeenText}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onOpenFriendChat(f)}
                      className="px-3.5 py-2 rounded-nexo-btn bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-[#5B1B66] hover:text-white dark:hover:bg-[#8B3FA3] text-xs font-bold transition-all flex items-center gap-1.5 btn-press"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Message</span>
                    </button>

                    {/* Friend Options Menu Button */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuFriendId(isMenuOpen ? null : f.friendId);
                        }}
                        className="p-2 rounded-full text-gray-400 hover:text-purple-600 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors btn-press"
                        aria-label="Friend options"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setActiveMenuFriendId(null)}
                          />
                          <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#1C1622] rounded-xl shadow-xl border border-purple-100 dark:border-purple-900/60 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                            <button
                              onClick={() => {
                                setActiveMenuFriendId(null);
                                setConfirmAction({ type: 'remove', friendship: f });
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              <span>Remove Friend</span>
                            </button>
                            <button
                              onClick={() => {
                                setActiveMenuFriendId(null);
                                setConfirmAction({ type: 'block', friendship: f });
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2 transition-colors"
                            >
                              <Ban className="w-3.5 h-3.5 text-red-500" />
                              <span>Block User</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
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
                    onClick={() => handleAccept(req.id, req.sender?.displayName)}
                    className="p-2.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-colors shadow-sm active:scale-95"
                    title="Accept"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDecline(req.id)}
                    className="p-2.5 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-500 hover:text-white transition-colors shadow-sm active:scale-95"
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

      {/* Confirmation Modal for Remove / Block */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#1C1622] rounded-2xl max-w-sm w-full p-5 border border-purple-100 dark:border-purple-900/50 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
              {confirmAction.type === 'remove' ? 'Remove Friend' : 'Block User'}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">
              {confirmAction.type === 'remove'
                ? `Are you sure you want to remove ${confirmAction.friendship.friend.displayName} from your friends list?`
                : `Are you sure you want to block ${confirmAction.friendship.friend.displayName}? They will no longer be able to message you or match with you.`}
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors shadow-sm"
              >
                {confirmAction.type === 'remove' ? 'Remove' : 'Block'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
