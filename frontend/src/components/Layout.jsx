import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { getUnreadCount } from '../services/api';
import { FiHome, FiMap, FiTruck, FiNavigation, FiCreditCard, FiBarChart2, FiFileText, FiBell, FiLogOut, FiMenu, FiX, FiMapPin } from 'react-icons/fi';

export default function Layout() {
  const { user, logout, isStudent, isManagerOrAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await getUnreadCount();
        setUnreadCount(res.data.count);
      } catch (e) { /* ignore */ }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard', show: true },
    { path: '/routes', icon: FiMap, label: 'Route Management', show: isManagerOrAdmin() },
    { path: '/fleets', icon: FiTruck, label: 'Fleet Management', show: isManagerOrAdmin() },
    { path: '/trips', icon: FiNavigation, label: 'Trip Management', show: true },
    { path: '/bus-passes', icon: FiCreditCard, label: 'Bus Pass Management', show: isManagerOrAdmin() },
    { path: '/my-pass', icon: FiCreditCard, label: 'My Bus Pass', show: isStudent() },
    { path: '/live-tracking', icon: FiMapPin, label: 'Live Tracking', show: true },
    { path: '/analytics', icon: FiBarChart2, label: 'Analytics', show: isManagerOrAdmin() },
    { path: '/reports', icon: FiFileText, label: 'Reports', show: isManagerOrAdmin() },
    { path: '/notifications', icon: FiBell, label: 'Notifications', show: true },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          {sidebarOpen && <h1 className="text-xl font-bold text-primary-700">🚌 Transport ERP</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-gray-100">
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.filter(item => item.show).map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={20} />
              {sidebarOpen && (
                <span className="flex-1">{item.label}</span>
              )}
              {item.path === '/notifications' && unreadCount > 0 && sidebarOpen && (
                <span className="bg-danger-500 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          {sidebarOpen && (
            <div className="mb-3 px-4">
              <p className="text-sm font-medium text-gray-800">{user?.fullName}</p>
              <p className="text-xs text-gray-500">{user?.role?.replace('_', ' ')}</p>
            </div>
          )}
          <button onClick={handleLogout} className="sidebar-link w-full text-danger-500 hover:bg-red-50 hover:text-danger-600">
            <FiLogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
