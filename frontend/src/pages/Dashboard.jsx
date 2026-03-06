import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboard } from '../services/api';
import { FiMap, FiTruck, FiNavigation, FiUsers, FiCreditCard, FiBell, FiAlertTriangle } from 'react-icons/fi';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2', '#b7e4c7'];

export default function Dashboard() {
  const { user, isStudent } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDashboard();
        setDashboard(res.data);
      } catch (e) {
        console.error('Dashboard error:', e);
      } finally {
        setLoading(false);
      }
    };
    if (!isStudent()) fetchData();
    else setLoading(false);
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  if (isStudent()) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Welcome, {user?.fullName}!</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <a href="/my-pass" className="card hover:shadow-md transition-shadow cursor-pointer">
            <FiCreditCard size={32} className="text-primary-600 mb-3" />
            <h3 className="text-lg font-semibold">My Bus Pass</h3>
            <p className="text-gray-500 text-sm mt-1">View and download your digital bus pass</p>
          </a>
          <a href="/live-tracking" className="card hover:shadow-md transition-shadow cursor-pointer">
            <FiMap size={32} className="text-success-500 mb-3" />
            <h3 className="text-lg font-semibold">Live Tracking</h3>
            <p className="text-gray-500 text-sm mt-1">Track your bus in real-time</p>
          </a>
          <a href="/notifications" className="card hover:shadow-md transition-shadow cursor-pointer">
            <FiBell size={32} className="text-warning-500 mb-3" />
            <h3 className="text-lg font-semibold">Notifications</h3>
            <p className="text-gray-500 text-sm mt-1">Check trip updates and alerts</p>
          </a>
        </div>
      </div>
    );
  }

  const stats = [
    { icon: FiMap, label: 'Total Routes', value: dashboard?.totalRoutes || 0, sub: `${dashboard?.activeRoutes || 0} active`, color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: FiTruck, label: 'Total Fleets', value: dashboard?.totalFleets || 0, sub: `${dashboard?.activeFleets || 0} active`, color: 'text-green-600', bg: 'bg-green-50' },
    { icon: FiNavigation, label: 'Total Trips', value: dashboard?.totalTrips || 0, sub: `${dashboard?.activeTrips || 0} in progress`, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { icon: FiUsers, label: 'Students', value: dashboard?.totalStudents || 0, sub: `${dashboard?.activeBusPasses || 0} bus passes`, color: 'text-purple-600', bg: 'bg-purple-50' },
    { icon: FiCreditCard, label: 'Active Passes', value: dashboard?.activeBusPasses || 0, sub: 'currently active', color: 'text-teal-600', bg: 'bg-teal-50' },
    { icon: FiBell, label: 'Unread Alerts', value: dashboard?.unreadNotifications || 0, sub: 'notifications', color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const routeData = dashboard?.routeWiseStudents?.map(r => ({
    name: r.routeName,
    value: r.studentCount,
  })) || [];

  const oilData = dashboard?.fleetOilSummary?.map(f => ({
    name: f.fleetNumber,
    liters: parseFloat(f.totalLiters),
    cost: parseFloat(f.totalCost),
  })) || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome back, {user?.fullName}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="card">
            <div className={`inline-flex items-center justify-center w-10 h-10 ${stat.bg} rounded-lg mb-3`}>
              <stat.icon className={stat.color} size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Route-wise Student Pie Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Route wise traveling details of students analytics</h3>
          {routeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={routeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  dataKey="value"
                  label={({ name, value }) => `${name}\n${value}`}
                  labelLine
                >
                  {routeData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-10">No data available</p>
          )}
        </div>

        {/* Fleet Oil Consumption Bar Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Specifies the oil consumed in liters on a given day for fleets</h3>
          {oilData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={oilData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="liters" name="Oil consumed in liters" fill="#0e9aa7" barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-10">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
}
