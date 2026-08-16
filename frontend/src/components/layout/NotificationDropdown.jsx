import { useEffect, useRef } from 'react';
import { Bell, CheckCheck, Circle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { notificationService } from '../../services/index';

function relativeTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  const weeks = Math.floor(diff / 604800000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days  < 7)  return `${days}d`;
  return `${weeks}w`;
}

export default function NotificationDropdown({ isOpen, onClose }) {
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { notifications, setNotifications, setUnreadCount, fetchNotifications } = useAppContext();

  // Fetch fresh notifications when the dropdown is opened
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = async (notif) => {
    onClose();
    if (!notif.read) {
      try {
        await notificationService.markAsRead(notif._id);
        setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (err) {
        // ignore
      }
    }
    // Navigate to requests page where they can see the accepted/rejected status
    navigate('/profile/requests');
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      // ignore
    }
  };

  return (
    <div 
      ref={dropdownRef}
      className="fixed sm:absolute top-[72px] sm:top-[52px] left-4 right-4 sm:left-auto sm:right-0 w-auto sm:w-[350px] max-h-[80vh] sm:max-h-[400px] bg-white border border-ink/10 rounded-[12px] shadow-lg flex flex-col overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink/5">
        <h3 className="font-semibold text-ink flex items-center gap-2">
          <Bell size={16} /> Notifications
        </h3>
        {notifications.some(n => !n.read) && (
          <button 
            onClick={handleMarkAllRead}
            className="text-[12px] font-medium text-moss hover:text-[#38543c] flex items-center gap-1"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-ink-soft">
            <Bell size={24} className="mx-auto mb-2 opacity-50" />
            <p className="text-[13px]">No notifications yet.</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {notifications.map(notif => (
              <button
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={`flex items-start gap-3 p-4 text-left transition-colors border-b border-ink/5 last:border-none
                  ${!notif.read ? 'bg-moss/5 hover:bg-moss/10' : 'bg-white hover:bg-ink/5'}`}
              >
                <div className="shrink-0 pt-1">
                  {!notif.read ? (
                    <Circle size={10} fill="currentColor" className="text-moss" />
                  ) : (
                    <div className="w-[10px] h-[10px]" /> /* placeholder */
                  )}
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <p className={`text-[13px] leading-snug ${!notif.read ? 'text-ink font-semibold' : 'text-ink/80'}`}>
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-ink-soft mt-1">
                    <Clock size={10} />
                    {relativeTime(notif.createdAt)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
