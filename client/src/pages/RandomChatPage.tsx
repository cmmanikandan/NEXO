import React, { useState, useEffect } from 'react';
import { renderAvatar } from '../lib/avatars';
import { ChatMessageList } from '../components/chat/ChatMessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { NextButton } from '../components/chat/NextButton';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { ProfilePreviewModal } from '../components/modals/ProfilePreviewModal';
import { FriendRequestModal } from '../components/modals/FriendRequestModal';
import { LeaveChatModal } from '../components/modals/LeaveChatModal';
import { ReportModal } from '../components/modals/ReportModal';
import { BlockModal } from '../components/modals/BlockModal';
import { useChatStore } from '../store/useChatStore';
import { useAuthStore } from '../store/useAuthStore';
import { useFriendsStore } from '../store/useFriendsStore';
import { ArrowLeft, User, CheckCircle2, UserPlus, Sparkles, LogOut } from 'lucide-react';

interface RandomChatPageProps {
  onReturnHome: () => void;
}

export const RandomChatPage: React.FC<RandomChatPageProps> = ({ onReturnHome }) => {
  const currentUserId = useAuthStore((state) => state.user?.id || '');
  const {
    status,
    partner,
    messages,
    isPartnerTyping,
    partnerLeftReason,
    sendTemporaryMessage,
    setTyping,
    nextPerson,
    leaveChat,
  } = useChatStore();

  const sendFriendRequest = useFriendsStore((state) => state.sendFriendRequest);

  // Modals state
  const [showProfilePreview, setShowProfilePreview] = useState(false);
  const [showFriendRequestModal, setShowFriendRequestModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  // Toast for match found
  const [showMatchToast, setShowMatchToast] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowMatchToast(false), 3000);
    return () => clearTimeout(t);
  }, [partner?.id]);

  const handleSendFriendRequest = async () => {
    if (!partner) return;
    const ok = await sendFriendRequest(partner.id);
    if (ok) {
      setRequestSent(true);
      setShowFriendRequestModal(false);
    }
  };

  const handleLeaveHome = () => {
    leaveChat();
    setShowLeaveModal(false);
    onReturnHome();
  };

  const handleFindAnother = () => {
    setShowLeaveModal(false);
    setRequestSent(false);
    nextPerson();
  };

  const handleNextClick = () => {
    setRequestSent(false);
    nextPerson();
  };

  if (!partner) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-4 text-center">
        <p className="text-sm text-gray-500 mb-4">No active conversation.</p>
        <button
          onClick={onReturnHome}
          className="px-6 py-2.5 rounded-full bg-[#5B1B66] text-white text-sm font-semibold"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#FAF8FC] dark:bg-[#0F0B12] relative overflow-hidden">
      {/* Match Found Toast Notification */}
      {showMatchToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-[#20C997] text-white px-4 py-2 rounded-full shadow-lg text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-4 h-4" />
          <span>You're connected! Someone new is ready to chat.</span>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-[#18121C]/90 backdrop-blur-md border-b border-purple-100/70 dark:border-purple-950/60 z-30 shrink-0">
        {/* Stranger Profile preview button */}
        <div
          onClick={() => setShowProfilePreview(true)}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shadow-sm transition-transform group-hover:scale-105">
            {renderAvatar(partner.avatarUrl, 'w-full h-full')}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#20C997] border-2 border-white dark:border-[#18121C]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-[#17131A] dark:text-white group-hover:text-[#8B3FA3] transition-colors">
                {partner.displayName}
              </h2>
            </div>
            <p className="text-[11px] text-[#20C997] font-medium flex items-center gap-1">
              ● Online
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Quick Friend Request */}
          <button
            onClick={() => setShowFriendRequestModal(true)}
            disabled={requestSent}
            className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-purple-100 transition-colors btn-press text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            title="Send Friend Request"
          >
            {requestSent ? (
              <Sparkles className="w-4 h-4 text-yellow-400" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{requestSent ? 'Sent' : 'Add Friend'}</span>
          </button>

          {/* Leave Button */}
          <button
            onClick={() => setShowLeaveModal(true)}
            className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors btn-press"
            title="Leave Chat"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Real-time Message Stream */}
      <div className="flex-1 flex flex-col min-h-0 bg-[#FAF8FC] dark:bg-[#0F0B12]">
        <ChatMessageList
          messages={messages}
          currentUserId={currentUserId}
          partnerAvatar={partner.avatarUrl}
          isEphemeral={true}
        />

        {/* Partner Typing status */}
        {isPartnerTyping && <TypingIndicator label="Stranger is typing..." />}

        {/* Partner Left Notice Banner */}
        {status === 'partner_left' && (
          <div className="mx-4 my-2 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-center animate-in fade-in duration-200">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-200 mb-1">
              {partnerLeftReason === 'next'
                ? 'Stranger moved to the next conversation.'
                : 'Stranger has disconnected.'}
            </p>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 mb-2.5">
              Ready for the next connection?
            </p>
            <button
              onClick={handleNextClick}
              className="px-5 py-2 rounded-full bg-[#5B1B66] text-white text-xs font-bold shadow-md hover:bg-[#8B3FA3] transition-colors btn-press"
            >
              Find Someone New
            </button>
          </div>
        )}
      </div>

      {/* Bottom Sticky Action: NEXT PERSON & Message Composer */}
      <div className="shrink-0 flex flex-col border-t border-purple-100/70 dark:border-purple-950/60 bg-white dark:bg-[#18121C]">
        {/* Prominent NEXT PERSON Action Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-purple-50 via-white to-purple-50 dark:from-purple-950/30 dark:via-[#18121C] dark:to-purple-950/30 border-b border-purple-100/40 dark:border-purple-950/40">
          <span className="text-[11px] font-semibold text-[#74707A] dark:text-[#AAA3B0] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8B3FA3] dark:bg-[#C084FC]" />
            Temporary Chat
          </span>

          <NextButton onClick={handleNextClick} />
        </div>

        {/* Message Composer */}
        <ChatInput
          onSendMessage={sendTemporaryMessage}
          onTyping={setTyping}
          placeholder="Message..."
          disabled={status === 'partner_left'}
        />
      </div>

      {/* Modals & Sheets */}
      <ProfilePreviewModal
        isOpen={showProfilePreview}
        profile={partner}
        onClose={() => setShowProfilePreview(false)}
        onAddFriend={() => {
          setShowProfilePreview(false);
          setShowFriendRequestModal(true);
        }}
        onReport={() => {
          setShowProfilePreview(false);
          setShowReportModal(true);
        }}
        onBlock={() => {
          setShowProfilePreview(false);
          setShowBlockModal(true);
        }}
        isRequestSent={requestSent}
      />

      <FriendRequestModal
        isOpen={showFriendRequestModal}
        partnerName={partner.displayName}
        onConfirm={handleSendFriendRequest}
        onClose={() => setShowFriendRequestModal(false)}
      />

      <LeaveChatModal
        isOpen={showLeaveModal}
        onLeaveHome={handleLeaveHome}
        onFindAnother={handleFindAnother}
        onClose={() => setShowLeaveModal(false)}
      />

      <ReportModal
        isOpen={showReportModal}
        targetUserId={partner.id}
        targetUserName={partner.displayName}
        onClose={() => setShowReportModal(false)}
        onReportSuccess={() => {
          // Immediately move to next person after reporting
          nextPerson();
        }}
      />

      <BlockModal
        isOpen={showBlockModal}
        targetUserName={partner.displayName}
        onConfirm={() => {
          setShowBlockModal(false);
          useFriendsStore.getState().sendFriendRequest(partner.id); // dummy call or block
          nextPerson();
        }}
        onClose={() => setShowBlockModal(false)}
      />
    </div>
  );
};
