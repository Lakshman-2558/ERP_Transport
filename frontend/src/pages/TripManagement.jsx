import { useState, useEffect } from 'react';
import { getTrips, createTrip, updateTripStatus, getActiveRoutes, getFleets } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiPlus, FiNavigation, FiPlay, FiSquare, FiAlertTriangle } from 'react-icons/fi';

export default function TripManagement() {
  const { isManagerOrAdmin } = useAuth();
  const [trips, setTrips] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [fleets, setFleets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [form, setForm] = useState({
    tripCode: '', routeId: '', fleetId: '', driverName: '', driverPhone: '',
    tripType: 'MORNING_PICKUP', departureTime: '', arrivalTime: '', tripDate: ''
  });

  useEffect(() => { fetchTrips(); fetchDropdowns(); }, [filterDate]);

  const fetchTrips = async () => {
    try { const res = await getTrips(); setTrips(res.data); } catch(e) { toast.error('Failed to load trips'); } finally { setLoading(false); }
  };

  const fetchDropdowns = async () => {
    try {
      const [routeRes, fleetRes] = await Promise.all([getActiveRoutes(), getFleets()]);
      setRoutes(routeRes.data); setFleets(fleetRes.data);
    } catch(e) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTrip(form);
      toast.success('Trip created');
      setShowForm(false); fetchTrips();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleStatusChange = async (tripId, status) => {
    const confirmMsg = status === 'BREAKDOWN' ? 'Mark as breakdown? Students will be notified.' :
                       status === 'CANCELLED' ? 'Cancel this trip? Students will be notified.' :
                       `Change status to ${status}?`;
    if (!confirm(confirmMsg)) return;
    try {
      await updateTripStatus(tripId, status);
      toast.success('Status updated');
      fetchTrips();
    } catch(e) { toast.error('Failed'); }
  };

  const getStatusActions = (trip) => {
    const actions = [];
    if (trip.status === 'SCHEDULED') {
      actions.push({ label: 'Start Trip', status: 'IN_PROGRESS', icon: FiPlay, color: 'text-green-600' });
      actions.push({ label: 'Cancel', status: 'CANCELLED', icon: FiSquare, color: 'text-red-600' });
    }
    if (trip.status === 'IN_PROGRESS') {
      actions.push({ label: 'Complete', status: 'COMPLETED', icon: FiSquare, color: 'text-blue-600' });
      actions.push({ label: 'Breakdown', status: 'BREAKDOWN', icon: FiAlertTriangle, color: 'text-orange-600' });
    }
    return actions;
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Trip Management</h1>
        <div className="flex gap-3">
          <input type="date" className="form-input" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
          {isManagerOrAdmin() && (
            <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2"><FiPlus /> Create Trip</button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Code</th><th className="table-header">Route</th>
            <th className="table-header">Fleet</th><th className="table-header">Driver</th>
            <th className="table-header">Type</th><th className="table-header">Departure</th>
            <th className="table-header">Date</th><th className="table-header">Status</th>
            {isManagerOrAdmin() && <th className="table-header">Actions</th>}
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {trips.map(trip => (
              <tr key={trip.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium"><div className="flex items-center gap-2"><FiNavigation className="text-indigo-500" />{trip.tripCode}</div></td>
                <td className="table-cell">{trip.routeName}</td>
                <td className="table-cell">{trip.fleetNumber}</td>
                <td className="table-cell">{trip.driverName}<br/><span className="text-xs text-gray-400">{trip.driverPhone}</span></td>
                <td className="table-cell"><span className="text-xs">{trip.tripType.replace(/_/g, ' ')}</span></td>
                <td className="table-cell">{trip.departureTime}</td>
                <td className="table-cell">{trip.tripDate}</td>
                <td className="table-cell"><span className={`status-badge status-${trip.status.toLowerCase()}`}>{trip.status.replace(/_/g, ' ')}</span></td>
                {isManagerOrAdmin() && (
                  <td className="table-cell">
                    <div className="flex gap-1">
                      {getStatusActions(trip).map((action, i) => (
                        <button key={i} onClick={() => handleStatusChange(trip.id, action.status)}
                          className={`p-1.5 ${action.color} hover:bg-gray-100 rounded-lg`} title={action.label}>
                          <action.icon size={14} />
                        </button>
                      ))}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {trips.length === 0 && <p className="text-center py-10 text-gray-400">No trips found</p>}
      </div>

      {/* Create Trip Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">Create Trip</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Trip Code</label><input className="form-input" value={form.tripCode} onChange={e => setForm({...form, tripCode: e.target.value})} required /></div>
                <div><label className="form-label">Trip Date</label><input type="date" className="form-input" value={form.tripDate} onChange={e => setForm({...form, tripDate: e.target.value})} required /></div>
                <div><label className="form-label">Route</label>
                  <select className="form-input" value={form.routeId} onChange={e => setForm({...form, routeId: e.target.value})} required>
                    <option value="">Select Route</option>
                    {routes.map(r => <option key={r.id} value={r.id}>{r.routeName} ({r.routeCode})</option>)}
                  </select>
                </div>
                <div><label className="form-label">Fleet</label>
                  <select className="form-input" value={form.fleetId} onChange={e => setForm({...form, fleetId: e.target.value})} required>
                    <option value="">Select Fleet</option>
                    {fleets.map(f => <option key={f.id} value={f.id}>{f.fleetNumber} ({f.vehicleRegistrationNo})</option>)}
                  </select>
                </div>
                <div><label className="form-label">Driver Name</label><input className="form-input" value={form.driverName} onChange={e => setForm({...form, driverName: e.target.value})} /></div>
                <div><label className="form-label">Driver Phone</label><input className="form-input" value={form.driverPhone} onChange={e => setForm({...form, driverPhone: e.target.value})} /></div>
                <div><label className="form-label">Trip Type</label>
                  <select className="form-input" value={form.tripType} onChange={e => setForm({...form, tripType: e.target.value})}>
                    <option>MORNING_PICKUP</option><option>EVENING_DROP</option><option>SPECIAL</option>
                  </select>
                </div>
                <div><label className="form-label">Departure Time</label><input type="time" className="form-input" value={form.departureTime} onChange={e => setForm({...form, departureTime: e.target.value})} required /></div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
