import React, { useState, useEffect } from 'react';
import { useAuthStore, CURRENT_TERMS_VERSION } from './store/useAuthStore';
import { useChatStore } from './store/useChatStore';
import { useFriendsStore } from './store/useFriendsStore';
import { socket } from './lib/socket';
import { Friendship } from '@shared/types';
import { sendPushNotification, requestNotificationPermission } from './lib/notifications';
import { NexoToastContainer } from './components/common/NexoToastContainer';
import { nexoToast } from './store/useToastStore';

// Layout
import { DesktopSidebar, TabType } from './components/layout/DesktopSidebar';
import { TopMobileHeader } from './components/layout/TopMobileHeader';

// Pages
import { SplashScreen } from './pages/SplashScreen';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfileWizardPage } from './pages/ProfileWizardPage';
import { TermsSafetyPage } from './pages/TermsSafetyPage';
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
  | 'terms_safety'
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
      // If user was matching when pressing back, cancel searching
      if (useChatStore.getState().status === 'matching') {
        cancelMatching();
      }

      if (e.state && e.state.view) {
        setView(e.state.view);
        if (e.state.tab) {
          setCurrentTab(e.state.tab);
        }
      } else {
        // Fallback to home dashboard
        setView('main');
        setCurrentTab('home');
      }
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
      setView('main');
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

    socket.on('chat:partnerLeft', () => {
      // Partner left or clicked Next — show toast and automatically find next match
      nexoToast.theyLeft();
      useChatStore.getState().resetRandomChat();
      setView('random_chat');
      socket.emit('match:start');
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
        const senderName = senderFriend?.friend?.displayName || 'Friend';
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

    socket.on('match:error', (data) => {
      if (data?.requiresTerms) {
        nexoToast.error('Please accept the NEXO Terms & Safety Rules before starting a random chat.');
        setView('terms_safety');
      } else {
        nexoToast.error(data?.message || 'Matchmaking error');
      }
    });

    return () => {
      socket.off('match:searching');
      socket.off('match:found');
      socket.off('match:cancelled');
      socket.off('match:error');
      socket.off('chat:message');
      socket.off('chat:typing');
      socket.off('chat:partnerLeft');
      socket.off('friend:message');
      socket.off('friend:onlineStatus');
      socket.off('friend:requestReceived');
      socket.off('friend:requestAccepted');
      socket.off('notification:new');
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
  ]);

  // Handle splash loaded - Check onboarding, profile wizard, and versioned terms acceptance
  const handleSplashLoaded = () => {
    const currentUser = useAuthStore.getState().user;
    const userId = currentUser?.id || '';
    const userWizardDone =
      localStorage.getItem(`nexo_wizard_completed_${userId}`) === 'true' ||
      localStorage.getItem('nexo_wizard_completed') === 'true';

    const localTermsAccepted =
      localStorage.getItem(`nexo_terms_accepted_${userId}`) === CURRENT_TERMS_VERSION ||
      localStorage.getItem('nexo_terms_accepted') === CURRENT_TERMS_VERSION;

    const isTermsAccepted = Boolean(
      (currentUser?.termsAccepted && currentUser?.termsVersion === CURRENT_TERMS_VERSION) ||
      localTermsAccepted
    );

    if (!hasCompletedOnboarding) {
      setView('onboarding');
    } else if (!userWizardDone) {
      setView('profile_wizard');
    } else if (!isTermsAccepted) {
      setView('terms_safety');
    } else {
      setView('main');
    }
  };

  const handleStartMatching = () => {
    const currentUser = useAuthStore.getState().user;
    const userId = currentUser?.id || '';
    const localTermsAccepted =
      localStorage.getItem(`nexo_terms_accepted_${userId}`) === CURRENT_TERMS_VERSION ||
      localStorage.getItem('nexo_terms_accepted') === CURRENT_TERMS_VERSION;

    const isTermsAccepted = Boolean(
      (currentUser?.termsAccepted && currentUser?.termsVersion === CURRENT_TERMS_VERSION) ||
      localTermsAccepted
    );

    if (!isTermsAccepted) {
      nexoToast.error('Please accept the NEXO Terms & Safety Rules before starting a random chat.');
      setView('terms_safety');
      return;
    }

    startMatching();
    navigateTo('random_chat');
  };

  const handleCancelMatching = () => {
    cancelMatching();
    goBack();
  };

  const handleOpenFriendChat = (friendship: Friendship) => {
    setActiveFriendship(friendship);
    navigateTo('friend_chat');
  };

  // Full-screen flows & overlays
  if (view === 'splash') {
    return <SplashScreen onLoaded={handleSplashLoaded} />;
  }

  if (view === 'onboarding') {
    return <OnboardingPage onComplete={() => setView('profile_wizard')} />;
  }

  if (view === 'profile_wizard') {
    return <ProfileWizardPage onComplete={() => setView('terms_safety')} />;
  }

  if (view === 'terms_safety') {
    return (
      <TermsSafetyPage
        onAccepted={() => {
          setView('main');
          setCurrentTab('home');
        }}
      />
    );
  }

  if (view === 'matching' || view === 'random_chat') {
    const userId = user?.id || '';
    const localTermsAccepted =
      localStorage.getItem(`nexo_terms_accepted_${userId}`) === CURRENT_TERMS_VERSION ||
      localStorage.getItem('nexo_terms_accepted') === CURRENT_TERMS_VERSION;

    const isTermsAccepted = Boolean(
      (user?.termsAccepted && user?.termsVersion === CURRENT_TERMS_VERSION) ||
      localTermsAccepted
    );

    if (!isTermsAccepted) {
      return (
        <TermsSafetyPage
          onAccepted={() => {
            setView('main');
            setCurrentTab('home');
          }}
        />
      );
    }

    return (
      <RandomChatPage
        onReturnHome={() => {
          setView('main');
          setCurrentTab('home');
        }}
      />
    );
  }

  if (view === 'friend_chat' && activeFriendship) {
    return (
      <FriendChatPage
        friendship={activeFriendship}
        onBack={goBack}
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
        onOpenFriends={() => navigateTab('friends')}
        onOpenChats={() => navigateTab('chats')}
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

  // Render tab content inside clean App Shell (without down nav)
  const renderTabContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <HomePage
            onStartMatching={handleStartMatching}
            onOpenFriends={() => navigateTab('friends')}
            onOpenChats={() => navigateTab('chats')}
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
        return null;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#FAF8FC] dark:bg-[#0F0B12] text-[#110D16] dark:text-[#F8F6FA] transition-colors">
      {/* Mobile Top Header (No bottom nav) */}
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

      {/* Global NEXO Floating Notification / Toast Container */}
      <NexoToastContainer position="global" />
    </div>
  );
};

export default App;
