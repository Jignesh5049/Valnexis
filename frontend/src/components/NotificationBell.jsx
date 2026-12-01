import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications]
  );

  const loadNotifications = () => {
    api
      .get('/notifications')
      .then((response) => setNotifications(response.data.notifications || []))
      .catch(() => undefined);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const markRead = async (notificationId) => {
    await api.patch(`/notifications/${notificationId}/read`);
    setNotifications((current) =>
      current.map((notification) =>
        notification._id === notificationId ? { ...notification, isRead: true } : notification
      )
    );
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })));
  };

  const groupedNotifications = useMemo(
    () => ({
      unread: notifications.filter((notification) => !notification.isRead),
      read: notifications.filter((notification) => notification.isRead)
    }),
    [notifications]
  );

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative inline-flex items-center gap-2 rounded-xl border border-[#7A9E7E]/25 px-3 py-2 text-sm text-[#E8F1F2] transition hover:border-[#B3EFB2]/45 hover:bg-[#31493C]/45"
      >
        <span className="h-4 w-4" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 17h5l-1.5-1.5V11a6.5 6.5 0 10-13 0v4.5L4 17h5" />
            <path d="M10 19a2 2 0 004 0" />
          </svg>
        </span>
        Alerts
        {unreadCount > 0 ? (
          <span className="absolute -right-2 -top-2 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-20 mt-3 w-96 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#7A9E7E]/25 bg-[#001A23]/96 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-[#7A9E7E]/20 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-[#E8F1F2]">Alerts Center</p>
              <p className="text-xs text-[#E8F1F2]/70">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</p>
            </div>
            {unreadCount > 0 ? (
              <button type="button" onClick={markAllRead} className="text-xs font-semibold text-[#B3EFB2] hover:text-[#E8F1F2]">
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-[28rem] overflow-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-sm text-[#E8F1F2]/65">No alerts yet. New scans and events will appear here.</div>
            ) : (
              <div className="space-y-4 px-4 py-4">
                {groupedNotifications.unread.length > 0 ? (
                  <section>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#B3EFB2]/90">Unread</p>
                    <ul className="mt-3 space-y-2">
                      {groupedNotifications.unread.map((notification) => (
                        <li key={notification._id} className="rounded-2xl border border-[#7A9E7E]/20 bg-[#31493C]/35 p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-[#E8F1F2]">{notification.title}</p>
                              <p className="mt-1 text-sm text-[#E8F1F2]/75">{notification.message}</p>
                              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#E8F1F2]/65">
                                <span className="rounded-full border border-[#7A9E7E]/20 bg-[#001A23]/40 px-2 py-0.5 uppercase tracking-[0.2em]">{notification.type}</span>
                                {notification.scanId ? (
                                  <Link className="text-[#B3EFB2] hover:text-[#E8F1F2]" to={`/scans/${notification.scanId}`} onClick={() => setOpen(false)}>
                                    Open scan
                                  </Link>
                                ) : null}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => markRead(notification._id)}
                              className="text-xs font-semibold text-[#B3EFB2] hover:text-[#E8F1F2]"
                            >
                              Mark read
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {groupedNotifications.read.length > 0 ? (
                  <section>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/55">Read</p>
                    <ul className="mt-3 space-y-2">
                      {groupedNotifications.read.slice(0, 4).map((notification) => (
                        <li key={notification._id} className="rounded-2xl border border-[#7A9E7E]/15 bg-[#001A23]/45 p-3">
                          <p className="font-medium text-[#E8F1F2]">{notification.title}</p>
                          <p className="mt-1 text-sm text-[#E8F1F2]/65">{notification.message}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
