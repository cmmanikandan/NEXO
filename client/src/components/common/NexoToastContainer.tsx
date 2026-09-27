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
        'pointer-events-none z-50 flex flex-col gap-2 transition-all',
        position === 'chat'
          ? 'absolute bottom-3 left-0 right-0 w-full px-3.5 sm:px-4 items-center'
          : 'fixed top-4 sm:top-6 right-0 sm:right-6 left-0 sm:left-auto w-full sm:w-auto px-3.5 sm:px-0 safe-top items-center sm:items-end',
        className
      )}
    >
      <div className="w-full sm:w-auto flex flex-col items-center sm:items-end gap-2 max-w-[480px]">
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
    }, 150);
  };

  const renderIcon = (type: NexoToastType) => {
    switch (type) {
      case 'match_found':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
            <Check className="w-5 h-5 stroke-[2.5]" />
          </div>
        );
      case 'skipped':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-[#F3E5F7] text-[#8B3FA3] dark:bg-purple-950/60 dark:text-[#C084FC] border border-purple-200/60 dark:border-purple-800/40">
            <Info className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'they_left':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
            <Info className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'request_sent':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-purple-50 text-[#8B3FA3] dark:bg-purple-950/60 dark:text-[#C084FC] border border-purple-200/50 dark:border-purple-800/40">
            <UserCheck className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'request_accepted':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
            <Check className="w-5 h-5 stroke-[2.5]" />
          </div>
        );
      case 'new_request':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-[#F3E5F7] text-[#5B1B66] dark:bg-purple-950/60 dark:text-[#EEDCF5] border border-purple-200/60 dark:border-purple-800/40">
            <UserPlus className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'message':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-[#F3E5F7] text-[#5B1B66] dark:bg-purple-950/60 dark:text-[#C084FC] border border-purple-200/60 dark:border-purple-800/40">
            <MessageCircle className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      case 'error':
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50">
            <AlertCircle className="w-5 h-5 stroke-[2.2]" />
          </div>
        );
      default:
        return (
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center bg-purple-50 text-[#5B1B66] dark:bg-purple-950/60 dark:text-white">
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
        'pointer-events-auto w-[92%] sm:w-[380px] rounded-[18px] p-3 sm:p-3.5 flex items-center justify-between gap-3',
        'bg-white/95 dark:bg-[#18121C]/95 text-[#17131A] dark:text-white',
        'border border-purple-100/90 dark:border-purple-900/40 shadow-xl shadow-purple-950/15 backdrop-blur-md',
        toast.onClick ? 'cursor-pointer' : '',
        isExiting
          ? 'animate-out fade-out slide-out-to-top-2 duration-150 fill-mode-forwards'
          : 'animate-in fade-in slide-in-from-top-3 duration-200 ease-out'
      )}
      style={{
        willChange: 'transform, opacity',
      }}
    >
      {/* LEFT: 48px x 48px Circular status icon */}
      {renderIcon(toast.type)}

      {/* CENTER: Title & Description */}
      <div className="flex-1 min-w-0 pr-1">
        <h3 className="text-[17px] sm:text-[18px] font-semibold text-[#17131A] dark:text-white leading-snug tracking-tight truncate">
          {toast.title}
        </h3>
        <p className="text-[13.5px] sm:text-[14px] text-[#74707A] dark:text-[#A8A29E] leading-snug line-clamp-2 mt-0.5">
          {toast.description}
        </p>
      </div>

      {/* ACTION BUTTON (e.g. VIEW) */}
      {toast.actionLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (toast.onAction) toast.onAction();
            handleClose();
          }}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-colors shrink-0 shadow-sm btn-press"
        >
          {toast.actionLabel}
        </button>
      )}

      {/* RIGHT: Close X Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full shrink-0 flex items-center justify-center text-[#74707A] dark:text-gray-400 hover:text-[#5B1B66] dark:hover:text-[#C084FC] hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors btn-press"
        title="Dismiss"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};
