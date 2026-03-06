import { useState, useEffect } from 'react';
import { getRoutes, createRoute, updateRoute, deleteRoute } from '../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin } from 'react-icons/fi';

export default function RouteManagement() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ routeName: '', routeCode: '', startLocation: '', endLocation: '', totalDistanceKm: '', estimatedTimeMinutes: '' });

  useEffect(() => { fetchRoutes(); }, []);

  const fetchRoutes = async () => {
    try {
      const res = await getRoutes();
      setRoutes(res.data);
    } catch (e) { toast.error('Failed to load routes'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateRoute(editing.id, form);
        toast.success('Route updated');
      } else {
        await createRoute(form);
        toast.success('Route created');
      }
      setShowForm(false);
      setEditing(null);
      setForm({ routeName: '', routeCode: '', startLocation: '', endLocation: '', totalDistanceKm: '', estimatedTimeMinutes: '' });
      fetchRoutes();
    } catch (e) { toast.error(e.response?.data?.message || 'Operation failed'); }
  };

  const handleEdit = (route) => {
    setEditing(route);
    setForm({ routeName: route.routeName, routeCode: route.routeCode, startLocation: route.startLocation, endLocation: route.endLocation, totalDistanceKm: route.totalDistanceKm || '', estimatedTimeMinutes: route.estimatedTimeMinutes || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this route?')) return;
    try {
      await deleteRoute(id);
      toast.success('Route deactivated');
      fetchRoutes();
    } catch (e) { toast.error('Failed to delete route'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Route Management</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ routeName: '', routeCode: '', startLocation: '', endLocation: '', totalDistanceKm: '', estimatedTimeMinutes: '' }); }} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Route
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editing ? 'Edit Route' : 'Create Route'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Route Name</label>
                  <input className="form-input" value={form.routeName} onChange={e => setForm({...form, routeName: e.target.value})} required />
                </div>
                <div>
                  <label className="form-label">Route Code</label>
                  <input className="form-input" value={form.routeCode} onChange={e => setForm({...form, routeCode: e.target.value})} required disabled={!!editing} />
                </div>
              </div>
              <div>
                <label className="form-label">Start Location</label>
                <input className="form-input" value={form.startLocation} onChange={e => setForm({...form, startLocation: e.target.value})} required />
              </div>
              <div>
                <label className="form-label">End Location</label>
                <input className="form-input" value={form.endLocation} onChange={e => setForm({...form, endLocation: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Distance (km)</label>
                  <input type="number" step="0.01" className="form-input" value={form.totalDistanceKm} onChange={e => setForm({...form, totalDistanceKm: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Est. Time (min)</label>
                  <input type="number" className="form-input" value={form.estimatedTimeMinutes} onChange={e => setForm({...form, estimatedTimeMinutes: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Routes Table */}
      <div className="card overflow-hidden p-0">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Code</th>
              <th className="table-header">Name</th>
              <th className="table-header">From</th>
              <th className="table-header">To</th>
              <th className="table-header">Distance</th>
              <th className="table-header">Time</th>
              <th className="table-header">Status</th>
              <th className="table-header">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {routes.map(route => (
              <tr key={route.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium">{route.routeCode}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-2">
                    <FiMapPin className="text-primary-500" size={16} />
                    {route.routeName}
                  </div>
                </td>
                <td className="table-cell">{route.startLocation}</td>
                <td className="table-cell">{route.endLocation}</td>
                <td className="table-cell">{route.totalDistanceKm ? `${route.totalDistanceKm} km` : '-'}</td>
                <td className="table-cell">{route.estimatedTimeMinutes ? `${route.estimatedTimeMinutes} min` : '-'}</td>
                <td className="table-cell">
                  <span className={`status-badge ${route.isActive ? 'status-active' : 'status-expired'}`}>
                    {route.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="table-cell">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(route)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><FiEdit2 size={16} /></button>
                    <button onClick={() => handleDelete(route.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><FiTrash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {routes.length === 0 && <p className="text-center py-10 text-gray-400">No routes found</p>}
      </div>
    </div>
  );
}
