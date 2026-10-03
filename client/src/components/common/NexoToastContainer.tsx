import React, { useEffect, useState } from 'react';
import { useToastStore, NexoToastItem, NexoToastType } from '../../store/useToastStore';
import {
  Check,
  Info,
  UserCheck,
  UserPlus,
  MessageCircle,
  AlertCircle,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface NexoToastContainerProps {
  /**
   * 'chat': Positioned directly above the chat composer bar
   * 'global': Fixed at the bottom of the screen (Home, Friends, Settings, etc.)
   */
  position?: 'chat' | 'global';
  className?: string;
}

export const NexoToastContainer: React.FC<NexoToastContainerProps> = ({
  position = 'global',
  className,
}) => {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className={cn(
        'pointer-events-none z-50 flex flex-col items-center gap-2.5 transition-all select-none',
        position === 'chat'
          ? 'absolute bottom-3 left-0 right-0 w-full px-3.5 sm:px-4'
          : 'fixed bottom-4 sm:bottom-6 left-0 right-0 w-full px-4 safe-bottom',
        className
      )}
    >
      <div className="w-full flex flex-col items-center gap-2.5 max-w-[580px] mx-auto">
        {toasts.map((toast) => (
          <SingleToast key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </div>
  );
};

interface SingleToastProps {
  toast: NexoToastItem;
  onDismiss: () => void;
}

const SingleToast: React.FC<SingleToastProps> = ({ toast, onDismiss }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!toast.duration) return;
    const timer = setTimeout(() => {
      handleClose();
    }, toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss();
    }, 180);
  };

  const renderIcon = (type: NexoToastType) => {
    switch (type) {
      case 'match_found':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-emerald-50 text-[#22C55E] dark:bg-emerald-950/60 dark:text-[#22C55E] border border-emerald-100 dark:border-emerald-900/50">
            <Check className="w-5 h-5 stroke-[2.6]" />
          </div>
        );
      case 'skipped':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <Info className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'they_left':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-amber-50 text-[#F59E0B] dark:bg-amber-950/60 dark:text-[#F59E0B] border border-amber-100 dark:border-amber-900/50">
            <Info className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'request_sent':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <UserCheck className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'request_accepted':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-emerald-50 text-[#22C55E] dark:bg-emerald-950/60 dark:text-[#22C55E] border border-emerald-100 dark:border-emerald-900/50">
            <Check className="w-5 h-5 stroke-[2.6]" />
          </div>
        );
      case 'new_request':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <UserPlus className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'message':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <MessageCircle className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'error':
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-rose-50 text-[#EF4444] dark:bg-rose-950/60 dark:text-[#EF4444] border border-rose-100 dark:border-rose-900/50">
            <AlertCircle className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      default:
        return (
          <div className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <Info className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div
      onClick={() => {
        if (toast.onClick) {
          toast.onClick();
          handleClose();
        }
      }}
      className={cn(
        'pointer-events-auto w-[92%] sm:w-full max-w-[580px] rounded-r-card p-4 sm:p-4.5 flex items-center justify-between gap-3.5',
        'bg-white dark:bg-[#19191B] text-[#171717] dark:text-[#F5F5F5]',
        'border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-lg shadow-black/5 backdrop-blur-md',
        toast.onClick ? 'cursor-pointer' : '',
        isExiting
          ? 'animate-out fade-out slide-out-to-bottom-3 duration-150 fill-mode-forwards'
          : 'animate-in fade-in slide-in-from-bottom-3 duration-200 ease-out'
      )}
      style={{
        willChange: 'transform, opacity',
      }}
    >
      {/* Icon */}
      {renderIcon(toast.type)}

      {/* Title & Description */}
      <div className="flex-1 min-w-0 pr-1">
        <h3 className="text-sm sm:text-base font-bold text-[#171717] dark:text-[#F5F5F5] leading-snug tracking-tight truncate">
          {toast.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#737373] dark:text-[#A1A1AA] leading-snug line-clamp-2 mt-0.5">
          {toast.description}
        </p>
      </div>

      {/* Action Button */}
      {toast.actionLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (toast.onAction) toast.onAction();
            handleClose();
          }}
          className="px-3.5 py-1.5 rounded-r-btn text-xs font-bold uppercase tracking-wider bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-colors shrink-0 shadow-xs btn-press"
        >
          {toast.actionLabel}
        </button>
      )}

      {/* Dismiss Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white hover:bg-[#FFF0EB] dark:hover:bg-[#222225] transition-colors btn-press"
        title="Dismiss"
        aria-label="Dismiss toast"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default NexoToastContainer;
