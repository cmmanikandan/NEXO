import React, { useState, useEffect } from 'react';
import { ArrowLeft, Ban, Check } from 'lucide-react';
import { BlockedUser } from '@shared/types';
import { api } from '../lib/api';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';

interface BlockedUsersPageProps {
  onBack: () => void;
}

export const BlockedUsersPage: React.FC<BlockedUsersPageProps> = ({ onBack }) => {
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBlocked();
  }, []);

  const loadBlocked = async () => {
    try {
      setIsLoading(true);
      const res = await api.getBlockedUsers();
      setBlockedUsers(res.blockedUsers);
      setIsLoading(false);
    } catch (err) {
      console.error('Error loading blocked users:', err);
      setIsLoading(false);
    }
  };

  const handleUnblock = async (blockedId: string) => {
    try {
      await api.unblockUser(blockedId);
      setBlockedUsers((prev) => prev.filter((b) => b.blockedId !== blockedId));
    } catch (err) {
      console.error('Error unblocking user:', err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 text-[#171717] dark:text-[#F5F5F5]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#FF5A36]/10 text-[#737373] dark:text-[#A1A1AA] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5]">
          Blocked Users
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-3">
        {blockedUsers.length === 0 ? (
          <EmptyState
            icon={Ban}
            title="No blocked users"
            description="Users you block will appear here. You will never be matched with blocked users again."
          />
        ) : (
          blockedUsers.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full overflow-hidden border border-[#EDE7E3] dark:border-[#2A2A2D]">
                  {renderAvatar(b.blockedUser?.avatarUrl || 'avatar-1', 'w-full h-full')}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">
                    {b.blockedUser?.displayName || `User #${b.blockedId.slice(0, 6)}`}
                  </h4>
                  <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">
                    Blocked
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleUnblock(b.blockedId)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#171717] dark:text-[#F5F5F5] hover:border-[#FF5A36] hover:text-[#FF5A36] dark:hover:border-[#FF5A36] dark:hover:text-[#FF5A36] transition-colors btn-press"
              >
                Unblock
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
