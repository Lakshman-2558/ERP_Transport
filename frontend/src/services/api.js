import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Add JWT token to every request
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// Routes
export const getRoutes = () => api.get('/routes');
export const getActiveRoutes = () => api.get('/routes/active');
export const getRouteById = (id) => api.get(`/routes/${id}`);
export const createRoute = (data) => api.post('/routes', data);
export const updateRoute = (id, data) => api.put(`/routes/${id}`, data);
export const deleteRoute = (id) => api.delete(`/routes/${id}`);

// Fleets
export const getFleets = () => api.get('/fleets');
export const getFleetById = (id) => api.get(`/fleets/${id}`);
export const createFleet = (data) => api.post('/fleets', data);
export const updateFleet = (id, data) => api.put(`/fleets/${id}`, data);
export const getOilConsumption = (fleetId) => api.get(`/fleets/${fleetId}/oil-consumption`);
export const addOilConsumption = (data) => api.post('/fleets/oil-consumption', data);
export const getMaintenance = (fleetId) => api.get(`/fleets/${fleetId}/maintenance`);
export const addMaintenance = (data) => api.post('/fleets/maintenance', data);
export const getRenewalReminders = () => api.get('/fleets/renewal-reminders');

// Trips
export const getTrips = () => api.get('/trips');
export const getTripsByDate = (date) => api.get(`/trips/date/${date}`);
export const getTripById = (id) => api.get(`/trips/${id}`);
export const getActiveTrips = () => api.get('/trips/active');
export const createTrip = (data) => api.post('/trips', data);
export const updateTripStatus = (id, status) => api.put(`/trips/${id}/status`, { status });
export const updateTripLocation = (id, data) => api.put(`/trips/${id}/location`, data);

// Bus Passes
export const getBusPasses = () => api.get('/bus-passes');
export const getBusPassById = (id) => api.get(`/bus-passes/${id}`);
export const getMyBusPass = () => api.get('/bus-passes/my-pass');
export const createBusPass = (data) => api.post('/bus-passes', data);
export const updateBusPass = (id, data) => api.put(`/bus-passes/${id}`, data);

// Notifications
export const getNotifications = () => api.get('/notifications');
export const getUnreadNotifications = () => api.get('/notifications/unread');
export const getUnreadCount = () => api.get('/notifications/unread-count');
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put('/notifications/read-all');

// Analytics
export const getDashboard = () => api.get('/analytics/dashboard');
export const getDashboardSummary = () => api.get('/analytics/dashboard');
export const getRouteStudents = () => api.get('/analytics/route-students');
export const getDailyOilSummary = (date) => api.get('/analytics/fleet-oil/daily', { params: { date } });
export const getOilSummaryByRange = (start, end) => api.get('/analytics/fleet-oil/range', { params: { start, end } });
export const getBranchTravel = () => api.get('/analytics/branch-travel');
export const getMaintenanceReport = () => api.get('/analytics/fleet-maintenance');
export const getStudentsWithoutPass = () => api.get('/analytics/students-without-pass');

export default api;
