import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RouteManagement from './pages/RouteManagement';
import FleetManagement from './pages/FleetManagement';
import TripManagement from './pages/TripManagement';
import BusPassManagement from './pages/BusPassManagement';
import LiveTracking from './pages/LiveTracking';
import StudentBusPass from './pages/StudentBusPass';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="routes" element={<PrivateRoute roles={['ADMIN', 'TRANSPORT_MANAGER']}><RouteManagement /></PrivateRoute>} />
        <Route path="fleets" element={<PrivateRoute roles={['ADMIN', 'TRANSPORT_MANAGER']}><FleetManagement /></PrivateRoute>} />
        <Route path="trips" element={<TripManagement />} />
        <Route path="bus-passes" element={<PrivateRoute roles={['ADMIN', 'TRANSPORT_MANAGER']}><BusPassManagement /></PrivateRoute>} />
        <Route path="my-pass" element={<PrivateRoute roles={['STUDENT']}><StudentBusPass /></PrivateRoute>} />
        <Route path="live-tracking" element={<LiveTracking />} />
        <Route path="analytics" element={<PrivateRoute roles={['ADMIN', 'TRANSPORT_MANAGER']}><Analytics /></PrivateRoute>} />
        <Route path="reports" element={<PrivateRoute roles={['ADMIN', 'TRANSPORT_MANAGER']}><Reports /></PrivateRoute>} />
        <Route path="notifications" element={<Notifications />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}
