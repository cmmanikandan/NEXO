import React, { useState, useEffect, useRef } from 'react';
import { renderAvatar } from '../lib/avatars';
import { ChatMessageList, ChatMessageListHandle } from '../components/chat/ChatMessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { NextButton } from '../components/chat/NextButton';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { ConnectionStatusBar } from '../components/chat/ConnectionStatusBar';
import { ProfilePreviewModal } from '../components/modals/ProfilePreviewModal';
import { LeaveChatModal } from '../components/modals/LeaveChatModal';
import { ReportModal } from '../components/modals/ReportModal';
import { BlockModal } from '../components/modals/BlockModal';
import { useChatStore } from '../store/useChatStore';
import { useAuthStore } from '../store/useAuthStore';
import { LogOut, X, ArrowLeft } from 'lucide-react';
import { useVisualViewport } from '../hooks/useVisualViewport';
import { usePresence } from '../hooks/usePresence';
import { RConnectLogo } from '../components/common/RConnectLogo';
import { MatchingPage } from './MatchingPage';

import { socket } from '../lib/socket';
import { PublicProfile, MessageReply } from '@shared/types';
import { NexoToastContainer } from '../components/common/NexoToastContainer';
import { nexoToast } from '../store/useToastStore';
import { useProfile } from '../store/useProfileCache';

interface RandomChatPageProps {
  onReturnHome: () => void;
}

export const RandomChatPage: React.FC<RandomChatPageProps> = ({ onReturnHome }) => {
  const currentUserId = useAuthStore((state) => state.user?.id || '');
  const {
    status,
    partner,
    roomId,
    messages,
    isPartnerTyping,
    partnerLeftReason,
    sendTemporaryMessage,
    setTyping,
    nextPerson,
    cancelMatching,
    leaveChat,
  } = useChatStore();

  // Resolve live partner profile from centralized cache
  const cachedPartner = useProfile(partner?.id || '', partner || undefined);
  const livePartner = cachedPartner || partner;

  // Visual viewport state — tracks visible height, top offset, and keyboard state
  const viewport = useVisualViewport();
  // Ref to scroll the message list to bottom when keyboard opens
  const messageScrollRef = useRef<ChatMessageListHandle>(null);

  // Firebase presence + connection quality
  const { connectionQuality, setupUserPresence, updateState, watchPartnerPresence } = usePresence();

  // Set up own presence when this page mounts
  useEffect(() => {
    if (currentUserId) {
      setupUserPresence(currentUserId);
    }
  }, [currentUserId, setupUserPresence]);

  // Update presence state as chat status changes
  useEffect(() => {
    if (!currentUserId) return;
    if (status === 'matching') {
      updateState(currentUserId, 'matching', null);
    } else if (status === 'in_chat' && roomId) {
      updateState(currentUserId, 'in_chat', roomId);
    } else if (status === 'idle' || status === 'partner_left') {
      updateState(currentUserId, 'online', null);
    }
  }, [status, roomId, currentUserId, updateState]);

  // Watch partner's Firebase presence — auto-next when they disappear
  const partnerUidRef = useRef<string | null>(null);
  const unsubPartnerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Clean up previous watcher
    if (unsubPartnerRef.current) {
      unsubPartnerRef.current();
      unsubPartnerRef.current = null;
    }

    if (partner?.id && status === 'in_chat') {
      partnerUidRef.current = partner.id;
      unsubPartnerRef.current = watchPartnerPresence(partner.id, () => {
        // Partner went offline via Firebase — treat same as socket disconnect
        // Only trigger if we're still in the same chat (not already moved on)
        if (partnerUidRef.current === partner.id) {
          nexoToast.theyLeft();
          handleNextClick();
        }
      });
    }

    return () => {
      if (unsubPartnerRef.current) {
        unsubPartnerRef.current();
        unsubPartnerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner?.id, status]);

  // Modals state
  const [showProfilePreview, setShowProfilePreview] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);

  // Message reply state
  const [replyingTo, setReplyingTo] = useState<MessageReply | null>(null);

  // Trigger match found toast on initial partner connect
  useEffect(() => {
    if (partner) {
      nexoToast.matchFound(partner.displayName);
    }
  }, [partner?.id, partner?.displayName]);

  const handleLeaveHome = () => {
    leaveChat();
    setShowLeaveModal(false);
    onReturnHome();
  };

  const handleNextClick = () => {
    nexoToast.skipped();
    setReplyingTo(null);
    nextPerson();
  };

  // Seamless Matchmaking Screen with Avatar Radar effects — shown during initial search, after Skip / Next Person, or when partner left
  if (!partner || status === 'matching') {
    return (
      <MatchingPage
        onCancel={() => {
          cancelMatching();
          onReturnHome();
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-x-0 max-w-2xl mx-auto flex flex-col bg-[#FFFAF8] dark:bg-[#0F0F10] overflow-hidden z-20"
      style={{
        top: `${viewport.offsetTop}px`,
        height: `${viewport.height}px`,
        maxHeight: `${viewport.height}px`,
      }}
    >
      {/* Connection Quality Bar — only visible when poor/offline */}
      <ConnectionStatusBar quality={connectionQuality} />

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#19191B]/95 backdrop-blur-md border-b border-[#EDE7E3] dark:border-[#2A2A2D] z-30 shrink-0 safe-top">
        <div className="flex items-center gap-2">
          {/* Back to Home Button */}
          <button
            onClick={() => {
              if (status === 'partner_left') {
                handleLeaveHome();
              } else {
                setShowLeaveModal(true);
              }
            }}
            className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#222225] text-[#737373] dark:text-[#A1A1AA] transition-colors btn-press"
            title="Leave & Return to Home"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Stranger Profile preview button */}
          <div
            onClick={() => setShowProfilePreview(true)}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs transition-transform group-hover:scale-105">
              {renderAvatar(livePartner?.avatarUrl || 'avatar-1', 'w-full h-full')}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#22C55E] border-2 border-white dark:border-[#19191B]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] group-hover:text-[#FF5A36] transition-colors">
                  {livePartner?.displayName || 'Anonymous Stranger'}
                </h2>
              </div>
              <p className="text-[11px] text-[#22C55E] font-semibold flex items-center gap-1">
                ● Connected
              </p>
            </div>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Leave Button */}
          <button
            onClick={() => setShowLeaveModal(true)}
            className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors btn-press"
            title="Leave Chat"
            aria-label="Leave Chat"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Real-time Message Stream */}
      <div className="flex-1 flex flex-col min-h-0 bg-[#FFFAF8] dark:bg-[#0F0F10] relative overflow-hidden">
        <ChatMessageList
          ref={messageScrollRef}
          messages={messages}
          currentUserId={currentUserId}
          partnerAvatar={partner.avatarUrl}
          partnerName={partner.displayName}
          isEphemeral={true}
          onReply={setReplyingTo}
          onReaction={(messageId, emoji) => useChatStore.getState().sendReaction(messageId, emoji)}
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
              className="px-5 py-2 rounded-r-btn bg-[#FF5A36] text-white text-xs font-bold shadow-xs hover:bg-[#E94727] active:bg-[#C93A20] transition-colors btn-press"
            >
              Find Someone New
            </button>
          </div>
        )}

        {/* Floating Toast Notification Container */}
        <NexoToastContainer position="chat" className="bottom-2" />
      </div>

      {/* Bottom Sticky Action: NEXT PERSON & Message Composer */}
      <div className="shrink-0 flex flex-col border-t border-[#EDE7E3] dark:border-[#2A2A2D] bg-white dark:bg-[#19191B] z-30">
        {/* Prominent NEXT PERSON Action Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#FFFAF8] dark:bg-[#19191B] border-b border-[#EDE7E3] dark:border-[#2A2A2D]">
          <span className="text-[11px] font-semibold text-[#737373] dark:text-[#A1A1AA] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            Connected
          </span>

          <NextButton onClick={handleNextClick} />
        </div>

        {/* Message Composer */}
        <ChatInput
          onSendMessage={(content, replyTo) => {
            sendTemporaryMessage(content, replyTo);
            setReplyingTo(null);
          }}
          onTyping={setTyping}
          onFocus={() => messageScrollRef.current?.scrollToBottom('instant')}
          placeholder="Message..."
          disabled={status === 'partner_left'}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          isKeyboardOpen={viewport.isKeyboardOpen}
        />
      </div>

      {/* Modals & Sheets */}
      <ProfilePreviewModal
        isOpen={showProfilePreview}
        profile={livePartner}
        onClose={() => setShowProfilePreview(false)}
        onReport={() => {
          setShowProfilePreview(false);
          setShowReportModal(true);
        }}
        onBlock={() => {
          setShowProfilePreview(false);
          setShowBlockModal(true);
        }}
      />

      <LeaveChatModal
        isOpen={showLeaveModal}
        onLeaveHome={handleLeaveHome}
        onFindAnother={handleNextClick}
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
          nextPerson();
        }}
        onClose={() => setShowBlockModal(false)}
      />
    </div>
  );
};
