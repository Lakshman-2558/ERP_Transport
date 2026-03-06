import { useState, useEffect } from 'react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../services/api';
import { toast } from 'react-toastify';
import { FiBell, FiCheck, FiCheckCircle, FiAlertTriangle, FiInfo } from 'react-icons/fi';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data);
    } catch (e) { toast.error('Failed to load notifications'); }
    setLoading(false);
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) { toast.error('Failed to mark as read'); }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (e) { toast.error('Failed to mark all as read'); }
  };

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIcon = (type) => {
    if (!type) return <FiInfo className="text-blue-500" />;
    const t = type.toLowerCase();
    if (t.includes('breakdown') || t.includes('alert') || t.includes('cancel')) return <FiAlertTriangle className="text-red-500" />;
    if (t.includes('renewal') || t.includes('reminder')) return <FiAlertTriangle className="text-orange-500" />;
    return <FiInfo className="text-blue-500" />;
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">{unreadCount} unread</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary flex items-center gap-2 text-sm">
            <FiCheckCircle /> Mark All Read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {['all', 'unread', 'read'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {f} {f === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FiBell size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">{filter === 'unread' ? 'No unread notifications' : 'No notifications found'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => (
            <div key={n.id} className={`card flex items-start gap-4 transition-all ${!n.isRead ? 'bg-blue-50 border-l-4 border-l-primary-500' : ''}`}>
              <div className="mt-1 text-xl">{getIcon(n.type)}</div>
              <div className="flex-1">
                <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  {n.type && <span className="ml-2 bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-xs">{n.type}</span>}
                </p>
              </div>
              {!n.isRead && (
                <button onClick={() => handleMarkRead(n.id)} className="text-primary-600 hover:text-primary-700 p-1" title="Mark as read">
                  <FiCheck size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
