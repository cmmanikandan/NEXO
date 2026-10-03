import React, { useState, useEffect } from 'react';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';
import { Users, UserPlus, Check, X, MessageSquare, User } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProfileCache } from '../store/useProfileCache';
import { Friendship } from '@shared/types';
import { formatLastSeen } from '../lib/utils';
import { nexoToast } from '../store/useToastStore';
import { FriendProfileSheet } from '../components/modals/FriendProfileSheet';
import { ReportModal } from '../components/modals/ReportModal';

interface FriendsPageProps {
  onOpenFriendChat: (friendship: Friendship) => void;
  onStartRandomChat: () => void;
}

export const FriendsPage: React.FC<FriendsPageProps> = ({
  onOpenFriendChat,
  onStartRandomChat,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [selectedFriendship, setSelectedFriendship] = useState<Friendship | null>(null);
  const [reportingFriend, setReportingFriend] = useState<Friendship | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'remove' | 'block';
    friendship: Friendship;
  } | null>(null);

  const currentUser = useAuthStore((state) => state.user);
  const profileCache = useProfileCache((state) => state.profiles);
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
  };

  const selectedPresence = selectedFriendship ? friendPresenceMap[selectedFriendship.friendId] : undefined;
  const isSelectedOnline = selectedPresence?.isOnline ?? (selectedFriendship?.isOnline ?? false);

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 safe-top">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-[#F5F5F5] font-sans">
            Friends
          </h1>
          <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-0.5">
            People you connected with and chose to keep in touch
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-[#FFF0EB] dark:bg-[#19191B] border border-[#FFE3DB] dark:border-[#2A2A2D] rounded-2xl mb-5">
        <button
          onClick={() => setActiveTab('friends')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'friends'
              ? 'bg-white dark:bg-[#222225] text-[#FF5A36] shadow-xs'
              : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Friends</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] font-bold">
            {friends.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'requests'
              ? 'bg-white dark:bg-[#222225] text-[#FF5A36] shadow-xs'
              : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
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
              title="No friends yet"
              description="Meet someone new and start building your circle."
              actionText="START RANDOM CHAT"
              onAction={onStartRandomChat}
            />
          ) : (
            friends.map((f) => {
              const liveProfile = profileCache[f.friendId] || f.friend;
              const presence = friendPresenceMap[f.friendId];
              const isOnline = presence?.isOnline ?? (f.isOnline ?? false);
              const lastSeenText = isOnline
                ? '● Online'
                : formatLastSeen(presence?.lastSeen);

              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs hover:border-[#FF5A36]/30 transition-all"
                >
                  {/* Left: Avatar & Info (tap to view profile) */}
                  <div
                    onClick={() => setSelectedFriendship(f)}
                    className="flex items-center gap-3.5 flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#EDE7E3] dark:border-[#2A2A2D] shrink-0">
                      {renderAvatar(liveProfile.avatarUrl, 'w-full h-full')}
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#19191B] ${
                          isOnline ? 'bg-[#22C55E]' : 'bg-gray-400'
                        }`}
                      />
                    </div>
                    <div className="truncate pr-2">
                      <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] truncate">
                        {liveProfile.displayName}
                      </h3>
                      <p className="text-xs text-[#737373] dark:text-[#A1A1AA] flex items-center gap-1">
                        <span className={isOnline ? 'text-[#22C55E] font-medium' : ''}>
                          {lastSeenText}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Right Actions: Message & Profile */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onOpenFriendChat(f)}
                      className="p-2 sm:px-3 sm:py-1.5 rounded-r-btn bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] hover:bg-[#FF5A36] hover:text-white transition-colors text-xs font-semibold flex items-center gap-1.5 btn-press"
                      title="Send message"
                      aria-label="Send message"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="hidden sm:inline">Message</span>
                    </button>

                    <button
                      onClick={() => setSelectedFriendship(f)}
                      className="p-2 rounded-r-btn border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#222225] transition-colors btn-press"
                      title="View profile"
                      aria-label="View profile"
                    >
                      <User className="w-4 h-4" />
                    </button>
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
              description="Friend requests will appear here."
            />
          ) : (
            requests.map((req) => {
              const liveSender = (req.senderId && profileCache[req.senderId]) || req.sender;
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-4 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-2">
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-[#EDE7E3] dark:border-[#2A2A2D] shrink-0">
                      {renderAvatar(liveSender?.avatarUrl || 'avatar-1', 'w-full h-full')}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] truncate">
                        {liveSender?.displayName || 'Anonymous Stranger'}
                      </h3>
                      {liveSender?.bio ? (
                        <p className="text-xs text-[#737373] dark:text-[#A1A1AA] line-clamp-1 italic">
                          "{liveSender.bio}"
                        </p>
                      ) : (
                        <p className="text-xs text-[#FF5A36] font-medium">
                          Wants to connect
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleAccept(req.id, liveSender?.displayName)}
                      className="px-3.5 py-2 rounded-r-btn bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 btn-press"
                      title="Accept request"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => handleDecline(req.id)}
                      className="px-3.5 py-2 rounded-r-btn bg-[#EDE7E3]/60 dark:bg-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-[#EDE7E3] hover:text-[#171717] dark:hover:text-white text-xs font-bold transition-colors btn-press"
                      title="Decline request"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Friend Profile Bottom Sheet */}
      <FriendProfileSheet
        isOpen={Boolean(selectedFriendship)}
        friendship={selectedFriendship}
        isOnline={isSelectedOnline}
        lastSeen={selectedPresence?.lastSeen}
        onClose={() => setSelectedFriendship(null)}
        onMessage={(f) => {
          setSelectedFriendship(null);
          onOpenFriendChat(f);
        }}
        onRemoveFriend={(f) => {
          setSelectedFriendship(null);
          setConfirmAction({ type: 'remove', friendship: f });
        }}
        onBlockFriend={(f) => {
          setSelectedFriendship(null);
          setConfirmAction({ type: 'block', friendship: f });
        }}
        onReportFriend={(f) => {
          setSelectedFriendship(null);
          setReportingFriend(f);
        }}
      />

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-r-card p-6 bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-2xl text-center space-y-3">
            <h3 className="text-lg font-bold text-[#171717] dark:text-[#F5F5F5]">
              {confirmAction.type === 'remove'
                ? `Remove ${confirmAction.friendship.friend.displayName}?`
                : `Block ${confirmAction.friendship.friend.displayName}?`}
            </h3>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] leading-relaxed">
              {confirmAction.type === 'remove'
                ? 'They will be removed from your friends list.'
                : 'They will be blocked and you will never be matched again.'}
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2.5 rounded-r-btn text-xs font-bold border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-[#FFF0EB] dark:hover:bg-[#222225]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className="flex-1 py-2.5 rounded-r-btn text-xs font-bold bg-[#EF4444] hover:bg-red-600 text-white shadow-xs"
              >
                {confirmAction.type === 'remove' ? 'Remove' : 'Block'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportingFriend && (
        <ReportModal
          isOpen={Boolean(reportingFriend)}
          targetUserId={reportingFriend.friendId}
          targetUserName={reportingFriend.friend.displayName}
          onClose={() => setReportingFriend(null)}
          onReportSuccess={() => {
            setReportingFriend(null);
            nexoToast.show('Report submitted successfully');
          }}
        />
      )}
    </div>
  );
};

export default FriendsPage;
