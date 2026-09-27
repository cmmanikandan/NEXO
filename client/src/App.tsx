import React, { useState, useEffect } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { useChatStore } from './store/useChatStore';
import { useFriendsStore } from './store/useFriendsStore';
import { socket } from './lib/socket';
import { Friendship } from '@shared/types';

// Layout
import { BottomNav, TabType } from './components/layout/BottomNav';
import { DesktopSidebar } from './components/layout/DesktopSidebar';

// Pages
import { SplashScreen } from './pages/SplashScreen';
import { OnboardingPage } from './pages/OnboardingPage';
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

type ViewType =
  | 'splash'
  | 'onboarding'
  | 'main'
  | 'matching'
  | 'random_chat'
  | 'friend_chat'
  | 'edit_profile'
  | 'settings'
  | 'notifications'
  | 'privacy'
  | 'blocked_users';

export const App: React.FC = () => {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const hasCompletedOnboarding = useAuthStore((state) => state.hasCompletedOnboarding);

  const [view, setView] = useState<ViewType>('splash');
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [activeFriendship, setActiveFriendship] = useState<Friendship | null>(null);

  // Chat store handlers
  const {
    status: chatStatus,
    startMatching,
    cancelMatching,
    handleMatchFound,
    handleIncomingMessage,
    handlePartnerTyping,
    handlePartnerLeft,
  } = useChatStore();

  // Friends store handlers
  const {
    handleIncomingFriendMessage,
    handleFriendOnlineStatus,
    handleNewRequest,
    handleRequestAccepted,
    handleNewNotification,
  } = useFriendsStore();

  // Bind Socket.IO Events
  useEffect(() => {
    socket.on('match:searching', () => {
      setView('matching');
    });

    socket.on('match:found', (data) => {
      handleMatchFound(data);
      setView('random_chat');
    });

    socket.on('match:cancelled', () => {
      setView('main');
    });

    socket.on('chat:message', (msg) => {
      handleIncomingMessage(msg);
    });

    socket.on('chat:typing', (data) => {
      handlePartnerTyping(data);
    });

    socket.on('chat:partnerLeft', ({ reason }) => {
      handlePartnerLeft(reason);
    });

    socket.on('friend:message', (msg) => {
      handleIncomingFriendMessage(msg);
    });

    socket.on('friend:onlineStatus', ({ userId, isOnline }) => {
      handleFriendOnlineStatus(userId, isOnline);
    });

    socket.on('friend:requestReceived', (req) => {
      handleNewRequest(req);
    });

    socket.on('friend:requestAccepted', ({ friendship }) => {
      handleRequestAccepted(friendship);
    });

    socket.on('notification:new', (notif) => {
      handleNewNotification(notif);
    });

    return () => {
      socket.off('match:searching');
      socket.off('match:found');
      socket.off('match:cancelled');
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

  // Handle splash loaded
  const handleSplashLoaded = () => {
    if (!hasCompletedOnboarding) {
      setView('onboarding');
    } else {
      setView('main');
    }
  };

  const handleStartMatching = () => {
    startMatching();
    setView('matching');
  };

  const handleCancelMatching = () => {
    cancelMatching();
    setView('main');
  };

  const handleOpenFriendChat = (friendship: Friendship) => {
    setActiveFriendship(friendship);
    setView('friend_chat');
  };

  // Full-screen overlays
  if (view === 'splash') {
    return <SplashScreen onLoaded={handleSplashLoaded} />;
  }

  if (view === 'onboarding') {
    return <OnboardingPage onComplete={() => setView('main')} />;
  }

  if (view === 'matching') {
    return <MatchingPage onCancel={handleCancelMatching} />;
  }

  if (view === 'random_chat') {
    return <RandomChatPage onReturnHome={() => setView('main')} />;
  }

  if (view === 'friend_chat' && activeFriendship) {
    return (
      <FriendChatPage
        friendship={activeFriendship}
        onBack={() => setView('main')}
        onBlockFriend={() => {
          setView('main');
        }}
      />
    );
  }

  if (view === 'edit_profile') {
    return <EditProfilePage onBack={() => setView('main')} />;
  }

  if (view === 'settings') {
    return (
      <SettingsPage
        onBack={() => setView('main')}
        onOpenPrivacy={() => setView('privacy')}
        onOpenBlockedUsers={() => setView('blocked_users')}
        onOpenNotifications={() => setView('notifications')}
      />
    );
  }

  if (view === 'notifications') {
    return (
      <NotificationsPage
        onBack={() => setView('main')}
        onOpenFriends={() => {
          setCurrentTab('friends');
          setView('main');
        }}
        onOpenChats={() => {
          setCurrentTab('chats');
          setView('main');
        }}
      />
    );
  }

  if (view === 'privacy') {
    return <PrivacyPage onBack={() => setView('settings')} />;
  }

  if (view === 'blocked_users') {
    return <BlockedUsersPage onBack={() => setView('settings')} />;
  }

  // Render tab content inside App Shell
  const renderTabContent = () => {
    switch (currentTab) {
      case 'home':
        return (
          <HomePage
            onStartMatching={handleStartMatching}
            onOpenFriends={() => setCurrentTab('friends')}
            onOpenNotifications={() => setView('notifications')}
            onOpenProfile={() => setCurrentTab('profile')}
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
            onEditProfile={() => setView('edit_profile')}
            onOpenSettings={() => setView('settings')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8FC] dark:bg-[#0F0B12] text-[#17131A] dark:text-white transition-colors">
      {/* Desktop Responsive Sidebar */}
      <DesktopSidebar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        onOpenNotifications={() => setView('notifications')}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 max-w-5xl mx-auto overflow-y-auto">
        {renderTabContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
      />
    </div>
  );
};

export default App;
