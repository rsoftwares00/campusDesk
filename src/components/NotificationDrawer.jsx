import { Bell, Check, CheckCheck, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext.jsx';
import { formatDate, formatTime } from '../utils/formatters.js';

export default function NotificationDrawer({ isOpen, onClose }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E8EAEE] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E8EAEE] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#299D91]" />
            <h2 className="text-base font-semibold text-[#191919]">Notifications</h2>
            {unreadCount > 0 && (
              <span className="text-xs font-medium text-[#299D91] tabular-nums">
                · {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#299D91] hover:text-[#23877D] px-2 py-1 rounded-md hover:bg-[#EBF7F5] transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#667085] hover:text-[#191919] hover:bg-[#F4F5F7]"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F0F1F4]">
          {notifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Bell className="w-8 h-8 text-[#D0D5DD] mx-auto mb-3" />
              <p className="text-sm font-medium text-[#191919]">All caught up</p>
              <p className="text-xs text-[#667085] mt-1">
                Real-time alerts for complaint updates, lost &amp; found matches, and volunteer approvals appear here.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`px-5 py-4 flex items-start justify-between gap-3 transition-colors ${
                  n.isRead ? 'bg-white' : 'bg-[#F4FAF9]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#191919]">{n.title}</p>
                  <p className="text-xs text-[#475467] mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-[#878787] mt-2 tabular-nums">
                    {formatDate(n.createdAt)} · {formatTime(n.createdAt)}
                  </p>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(n._id)}
                    className="p-1.5 rounded-md text-[#299D91] hover:bg-[#EBF7F5] shrink-0"
                    title="Mark as read"
                    aria-label="Mark notification as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
