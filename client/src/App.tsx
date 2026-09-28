import React, { useState, useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { useChatStore } from './store/useChatStore';
import { useFriendsStore } from './store/useFriendsStore';
import { useProfileCache } from './store/useProfileCache';
import { socket } from './lib/socket';
import { Friendship } from '@shared/types';
import { sendPushNotification, requestNotificationPermission } from './lib/notifications';
import { NexoToastContainer } from './components/common/NexoToastContainer';
import { nexoToast } from './store/useToastStore';

// Layout
import { DesktopSidebar, TabType } from './components/layout/DesktopSidebar';
import { TopMobileHeader } from './components/layout/TopMobileHeader';
import { BottomNav } from './components/layout/BottomNav';

// Pages
import { SplashScreen } from './pages/SplashScreen';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfileWizardPage } from './pages/ProfileWizardPage';
import { HomePage } from './pages/HomePage';
import { MatchingPage } from './pages/MatchingPage';
import { RandomChatPage } from './pages/RandomChatPage';
import { FriendsPage } from './pages/FriendsPage';
import { FriendChatPage } from './pages/FriendChatPage';
import { ChatsListPage } from './pages/ChatsListPage';
import { ProfilePage } from './pages/ProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { BlockedUsersPage } from './pages/BlockedUsersPage';
import { TermsPage } from './pages/TermsPage';
import { SafetyCenterPage } from './pages/SafetyCenterPage';
import { GuidelinesPage } from './pages/GuidelinesPage';
import { HelpSupportPage } from './pages/HelpSupportPage';

type ViewType =
  | 'splash'
  | 'onboarding'
  | 'profile_wizard'
  | 'main'
  | 'matching'
  | 'random_chat'
  | 'friend_chat'
  | 'edit_profile'
  | 'settings'
  | 'notifications'
  | 'privacy'
  | 'blocked_users'
  | 'terms'
  | 'safety_center'
  | 'guidelines'
  | 'help_support';

export const App: React.FC = () => {
  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);

  const [view, setView] = useState<ViewType>('splash');
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [activeFriendship, setActiveFriendship] = useState<Friendship | null>(null);

  // Chat store handlers
  const {
    startMatching,
    cancelMatching,
    handleMatchFound,
    handleIncomingMessage,
    handlePartnerTyping,
    handlePartnerLeft,
  } = useChatStore();

  // Current user and friends store handlers
  const user = useAuthStore((state) => state.user);
  const friends = useFriendsStore((state) => state.friends);
  const {
    handleIncomingFriendMessage,
    handleFriendOnlineStatus,
    handleNewRequest,
    handleRequestAccepted,
    handleNewNotification,
    handleProfileUpdated,
    subscribeToFriends,
    subscribeToRequests,
    watchFriendPresence,
    fetchConversations,
  } = useFriendsStore();

  // Global subscriptions: keep friends, pending requests, and conversations fresh everywhere
  useEffect(() => {
    if (!user?.id) return;
    const unsubFriends = subscribeToFriends(user.id);
    const unsubRequests = subscribeToRequests(user.id);
    fetchConversations();

    return () => {
      unsubFriends();
      unsubRequests();
    };
  }, [user?.id, subscribeToFriends, subscribeToRequests, fetchConversations]);

  // Global presence monitoring for all friends
  useEffect(() => {
    if (!friends.length) return;
    const cleanups = friends.map((f) => watchFriendPresence(f.friendId));
    return () => {
      cleanups.forEach((cleanup) => cleanup && cleanup());
    };
  }, [friends, watchFriendPresence]);

  // Navigation helpers fully synchronized with mobile browser history
  const navigateTab = (newTab: TabType) => {
    if (newTab === currentTab && view === 'main') return;
    window.history.pushState({ tab: newTab, view: 'main' }, '');
    setCurrentTab(newTab);
    setView('main');
  };

  const navigateTo = (nextView: ViewType) => {
    window.history.pushState({ tab: currentTab, view: nextView }, '');
    setView(nextView);
  };

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      if (view !== 'main') {
        setView('main');
      } else if (currentTab !== 'home') {
        setCurrentTab('home');
      }
    }
  };

  // Popstate listener for mobile hardware back button and swipe back gesture
  useEffect(() => {
    // Initial baseline state
    if (!window.history.state) {
      window.history.replaceState({ tab: 'home', view: 'main' }, '');
    }

    const handlePopState = (e: PopStateEvent) => {
      const destView = e.state?.view || 'main';
      const destTab = e.state?.tab || 'home';

      // If user navigated away from random chat / matching
      if (destView !== 'random_chat' && destView !== 'matching') {
        const chatStore = useChatStore.getState();
        if (chatStore.status === 'matching') {
          chatStore.cancelMatching();
        } else if (chatStore.status === 'in_chat') {
          chatStore.leaveChat();
        }
      } else {
        // Prevent browser back button from unexpectedly throwing user into matching screen
        const chatStatus = useChatStore.getState().status;
        if (chatStatus !== 'in_chat' && chatStatus !== 'matching') {
          setView('main');
          setCurrentTab(currentTab === 'friends' ? 'friends' : 'chats');
          window.history.replaceState({ view: 'main', tab: currentTab === 'friends' ? 'friends' : 'chats' }, '');
          return;
        }
      }

      setView(destView);
      setCurrentTab(destTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [cancelMatching]);

  // Bind Socket.IO Events
  useEffect(() => {
    socket.on('match:searching', () => {
      // Server already re-queued us; just reset UI state and stay in random_chat
      useChatStore.getState().resetRandomChat();
      setView('random_chat');
    });

    socket.on('match:found', (data) => {
      handleMatchFound(data);
      sendPushNotification('Partner Found! ⚡', {
        body: `You are connected with ${data.partner?.displayName || 'a stranger'}. Say hi!`,
      });
      setView('random_chat');
    });

    socket.on('match:cancelled', () => {
      // Handled cleanly via user action; do not force reset view here
    });

    socket.on('chat:message', (msg) => {
      handleIncomingMessage(msg);
      if (document.hidden) {
        sendPushNotification('New Message 💬', {
          body: msg.content,
        });
      }
    });

    socket.on('chat:typing', (data) => {
      handlePartnerTyping(data);
    });

    socket.on('chat:reaction', (data) => {
      useChatStore.getState().handleReaction(data);
    });

    socket.on('chat:partnerLeft', (data) => {
      // Partner left or clicked Next — show toast and automatically find next match
      const reason = data?.reason;
      if (reason === 'next') {
        nexoToast.show('Stranger skipped the chat. Finding next match...');
      } else {
        nexoToast.theyLeft();
      }
      useChatStore.getState().resetRandomChat();
      setView('random_chat');
    });

    socket.on('friend:message', (msg) => {
      handleIncomingFriendMessage(msg);
      sendPushNotification('Friend Message 💬', {
        body: msg.content,
      });

      // Show in-app NEXO toast if not currently viewing this chat
      const currentActive = activeFriendship;
      if (view !== 'friend_chat' || currentActive?.friendId !== msg.senderId) {
        const senderFriend = useFriendsStore.getState().friends.find((f) => f.friendId === msg.senderId);
        // Resolve display name from profile cache first, fall back to friendship snapshot
        const cachedProfile = useProfileCache.getState().profiles[msg.senderId];
        const senderName = cachedProfile?.displayName || senderFriend?.friend?.displayName || 'Friend';
        nexoToast.message(senderName, msg.content, () => {
          if (senderFriend) {
            handleOpenFriendChat(senderFriend);
          } else {
            navigateTab('chats');
          }
        });
      }
    });

    socket.on('friend:onlineStatus', ({ userId, isOnline }) => {
      handleFriendOnlineStatus(userId, isOnline);
    });

    socket.on('friend:requestReceived', (req) => {
      handleNewRequest(req);
      const senderName = req.sender?.displayName || 'Someone';
      nexoToast.newRequest(senderName, () => {
        navigateTab('friends');
      });
      sendPushNotification('New Friend Request 👋', {
        body: `${senderName} sent you a friend request`,
      });
    });

    socket.on('friend:requestAccepted', ({ friendship }) => {
      handleRequestAccepted(friendship);
      // Also refresh conversations so the friend chat appears in Chats tab immediately
      useFriendsStore.getState().fetchConversations();
      nexoToast.requestAccepted(friendship.friend?.displayName);
      sendPushNotification('Friend Request Accepted! 🎉', {
        body: 'You are now friends and can message anytime.',
      });
    });

    socket.on('notification:new', (notif) => {
      handleNewNotification(notif);
      sendPushNotification(notif.title, {
        body: notif.message,
      });
    });

    socket.on('profile:updated', ({ userId, profile }) => {
      // Update the centralized cache and all friend/conversation snapshots
      handleProfileUpdated(userId, profile);

      // Also update the random chat partner if this user is currently matched with them
      const chatState = useChatStore.getState();
      if (chatState.partner?.id === userId) {
        chatState.updatePartnerProfile(profile);
      }

      // Also update the profile cache (redundant but safe)
      useProfileCache.getState().upsertProfile(profile);
    });

    socket.on('friend:messagesRead', ({ conversationId, readBy }) => {
      useFriendsStore.getState().handleMessagesRead(conversationId, readBy);
    });

    socket.on('friend:reaction', ({ conversationId, messageId, userId, emoji }) => {
      useFriendsStore.getState().handleReaction(conversationId, messageId, userId, emoji);
    });

    socket.on('match:error', (data) => {
      if (data?.requiresTerms) {
        // Automatically accept terms and seamlessly continue matching
        useAuthStore.getState().acceptTerms().then(() => {
          socket.emit('match:start');
        });
        return;
      }
      nexoToast.error(data?.message || 'Matchmaking error');
    });

    return () => {
      socket.off('match:searching');
      socket.off('match:found');
      socket.off('match:cancelled');
      socket.off('match:error');
      socket.off('chat:message');
      socket.off('chat:typing');
      socket.off('chat:reaction');
      socket.off('chat:partnerLeft');
      socket.off('friend:message');
      socket.off('friend:onlineStatus');
      socket.off('friend:requestReceived');
      socket.off('friend:requestAccepted');
      socket.off('friend:messagesRead');
      socket.off('friend:reaction');
      socket.off('notification:new');
      socket.off('profile:updated');
    };

  }, [
    handleMatchFound,
    handleIncomingMessage,
    handlePartnerTyping,
    handlePartnerLeft,
    handleIncomingFriendMessage,
    handleFriendOnlineStatus,
    handleNewRequest,
    handleRequestAccepted,
    handleNewNotification,
    handleProfileUpdated,
  ]);

  // Handle splash loaded - Check onboarding and profile wizard
  const handleSplashLoaded = () => {
    const userId = useAuthStore.getState().user?.id || '';
    const userWizardDone =
      localStorage.getItem(`nexo_wizard_completed_${userId}`) === 'true' ||
      localStorage.getItem('nexo_wizard_completed') === 'true';

    if (!hasCompletedOnboarding) {
      setView('onboarding');
    } else if (!userWizardDone) {
      setView('profile_wizard');
    } else {
      setView('main');
    }
  };

  const handleStartMatching = () => {
    setView('random_chat');
    try {
      window.history.pushState({ tab: currentTab, view: 'random_chat' }, '');
    } catch (e) {
      // ignore
    }
    startMatching();
  };

  const handleCancelMatching = () => {
    cancelMatching();
    setView('main');
    setCurrentTab('home');
    window.history.replaceState({ tab: 'home', view: 'main' }, '');
  };

  const handleOpenFriendChat = (friendship: Friendship) => {
    setActiveFriendship(friendship);
    navigateTo('friend_chat');
  };

  const handleBackFromFriendChat = () => {
    setActiveFriendship(null);
    setView('main');
    const returnTab = currentTab === 'friends' ? 'friends' : 'chats';
    setCurrentTab(returnTab);
    window.history.replaceState({ view: 'main', tab: returnTab }, '');
  };

  // Full-screen flows & overlays
  if (view === 'splash') {
    return <SplashScreen onLoaded={handleSplashLoaded} />;
  }

  if (view === 'onboarding') {
    return <OnboardingPage onComplete={() => setView('profile_wizard')} />;
  }

  if (view === 'profile_wizard') {
    return <ProfileWizardPage onComplete={() => setView('main')} />;
  }

  if (view === 'matching' || view === 'random_chat') {
    return (
      <RandomChatPage
        onReturnHome={() => {
          useChatStore.getState().cancelMatching();
          useChatStore.getState().leaveChat();
          setView('main');
          setCurrentTab('home');
          window.history.replaceState({ tab: 'home', view: 'main' }, '');
        }}
      />
    );
  }

  if (view === 'friend_chat' && activeFriendship) {
    return (
      <FriendChatPage
        friendship={activeFriendship}
        onBack={handleBackFromFriendChat}
        onBlockFriend={() => {
          setView('main');
          setCurrentTab('friends');
        }}
      />
    );
  }

  const renderFullPage = (content: React.ReactNode) => (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain bg-[#FAF8FC] dark:bg-[#0F0B12] z-20">
      {content}
    </div>
  );

  if (view === 'edit_profile') {
    return renderFullPage(<EditProfilePage onBack={goBack} />);
  }

  if (view === 'settings') {
    return renderFullPage(
      <SettingsPage
        onBack={goBack}
        onOpenPrivacy={() => navigateTo('privacy')}
        onOpenBlockedUsers={() => navigateTo('blocked_users')}
        onOpenNotifications={() => navigateTo('notifications')}
        onOpenTerms={() => navigateTo('terms')}
        onOpenSafetyCenter={() => navigateTo('safety_center')}
        onOpenGuidelines={() => navigateTo('guidelines')}
        onOpenHelpSupport={() => navigateTo('help_support')}
      />
    );
  }

  if (view === 'notifications') {
    return renderFullPage(
      <NotificationsPage
        onBack={goBack}
      />
    );
  }

  if (view === 'privacy') {
    return renderFullPage(<PrivacyPage onBack={goBack} />);
  }

  if (view === 'blocked_users') {
    return renderFullPage(<BlockedUsersPage onBack={goBack} />);
  }

  if (view === 'terms') {
    return renderFullPage(<TermsPage onBack={goBack} />);
  }

  if (view === 'safety_center') {
    return renderFullPage(
      <SafetyCenterPage
        onBack={goBack}
        onOpenGuidelines={() => navigateTo('guidelines')}
      />
    );
  }

  if (view === 'guidelines') {
    return renderFullPage(<GuidelinesPage onBack={goBack} />);
  }

  if (view === 'help_support') {
    return renderFullPage(<HelpSupportPage onBack={goBack} />);
  }

  // Render tab content inside clean App Shell (Home & Profile)
  const renderTabContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <HomePage
            onStartMatching={handleStartMatching}
            onOpenProfile={() => navigateTab('profile')}
          />
        );
      case 'friends':
        return (
          <FriendsPage
            onOpenFriendChat={handleOpenFriendChat}
            onStartRandomChat={handleStartMatching}
          />
        );
      case 'chats':
        return (
          <ChatsListPage
            onOpenConversation={handleOpenFriendChat}
            onStartRandomChat={handleStartMatching}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            onBack={() => navigateTab('home')}
            onEditProfile={() => navigateTo('edit_profile')}
            onOpenSettings={() => navigateTo('settings')}
          />
        );
      default:
        return (
          <HomePage
            onStartMatching={handleStartMatching}
            onOpenProfile={() => navigateTab('profile')}
          />
        );
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#FAF8FC] dark:bg-[#0F0B12] text-[#110D16] dark:text-[#F8F6FA] transition-colors">
      {/* Mobile Top Header */}
      <TopMobileHeader
        currentTab={currentTab}
        onTabChange={(tab) => navigateTab(tab)}
        onOpenNotifications={() => navigateTo('notifications')}
      />

      {/* Desktop Responsive Sidebar */}
      <DesktopSidebar
        currentTab={currentTab}
        onTabChange={(tab) => navigateTab(tab)}
        onOpenNotifications={() => navigateTo('notifications')}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 max-w-4xl mx-auto overflow-y-auto w-full">
        {renderTabContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={(tab) => navigateTab(tab)}
      />

      {/* Global NEXO Floating Notification / Toast Container */}
      <NexoToastContainer position="global" />
    </div>
  );
};

export default App;
