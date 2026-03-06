import { useState, useEffect } from 'react';
import { getBusPasses, createBusPass, updateBusPass, getActiveRoutes, getTrips } from '../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiCreditCard } from 'react-icons/fi';

export default function BusPassManagement() {
  const [passes, setPasses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    passNumber: '', studentId: '', routeId: '', tripId: '', boardingStopId: '',
    issueDate: '', expiryDate: '', academicYear: '', feeAmount: '', feePaid: false
  });

  useEffect(() => { fetchPasses(); fetchRoutes(); }, []);

  const fetchPasses = async () => {
    try { const res = await getBusPasses(); setPasses(res.data); } catch(e) { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  const fetchRoutes = async () => {
    try { const res = await getActiveRoutes(); setRoutes(res.data); } catch(e) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await updateBusPass(editing.id, form); toast.success('Bus pass updated'); }
      else { await createBusPass(form); toast.success('Bus pass created'); }
      setShowForm(false); setEditing(null); fetchPasses();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Bus Pass Management</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ passNumber: '', studentId: '', routeId: '', tripId: '', boardingStopId: '', issueDate: '', expiryDate: '', academicYear: '', feeAmount: '', feePaid: false }); }} className="btn-primary flex items-center gap-2"><FiPlus /> Issue Bus Pass</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full">
          <thead><tr>
            <th className="table-header">Pass #</th><th className="table-header">Student</th>
            <th className="table-header">Roll No</th><th className="table-header">Branch</th>
            <th className="table-header">Route</th><th className="table-header">Valid Till</th>
            <th className="table-header">Fee</th><th className="table-header">Status</th>
            <th className="table-header">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {passes.map(pass => (
              <tr key={pass.id} className="hover:bg-gray-50">
                <td className="table-cell font-medium"><div className="flex items-center gap-2"><FiCreditCard className="text-teal-600" />{pass.passNumber}</div></td>
                <td className="table-cell">{pass.studentName}</td>
                <td className="table-cell">{pass.studentRollNo}</td>
                <td className="table-cell">{pass.branch}</td>
                <td className="table-cell">{pass.routeName}</td>
                <td className="table-cell">{pass.expiryDate}</td>
                <td className="table-cell">
                  <span>{pass.feeAmount ? `₹${pass.feeAmount}` : '-'}</span>
                  {pass.feePaid && <span className="ml-1 text-green-600 text-xs">✓ Paid</span>}
                </td>
                <td className="table-cell"><span className={`status-badge status-${pass.status.toLowerCase()}`}>{pass.status}</span></td>
                <td className="table-cell">
                  <button onClick={() => { setEditing(pass); setForm(pass); setShowForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><FiEdit2 /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {passes.length === 0 && <p className="text-center py-10 text-gray-400">No bus passes found</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editing ? 'Edit Bus Pass' : 'Issue New Bus Pass'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Pass Number</label><input className="form-input" value={form.passNumber} onChange={e => setForm({...form, passNumber: e.target.value})} required disabled={!!editing} /></div>
                <div><label className="form-label">Student ID</label><input type="number" className="form-input" value={form.studentId} onChange={e => setForm({...form, studentId: e.target.value})} required disabled={!!editing} /></div>
                <div><label className="form-label">Route</label>
                  <select className="form-input" value={form.routeId} onChange={e => setForm({...form, routeId: e.target.value})} required>
                    <option value="">Select Route</option>
                    {routes.map(r => <option key={r.id} value={r.id}>{r.routeName}</option>)}
                  </select>
                </div>
                <div><label className="form-label">Academic Year</label><input className="form-input" value={form.academicYear} onChange={e => setForm({...form, academicYear: e.target.value})} /></div>
                <div><label className="form-label">Issue Date</label><input type="date" className="form-input" value={form.issueDate} onChange={e => setForm({...form, issueDate: e.target.value})} required /></div>
                <div><label className="form-label">Expiry Date</label><input type="date" className="form-input" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} required /></div>
                <div><label className="form-label">Fee Amount (₹)</label><input type="number" step="0.01" className="form-input" value={form.feeAmount} onChange={e => setForm({...form, feeAmount: e.target.value})} /></div>
                <div className="flex items-end pb-2"><label className="flex items-center gap-2"><input type="checkbox" checked={form.feePaid} onChange={e => setForm({...form, feePaid: e.target.checked})} className="w-4 h-4" /> <span className="text-sm">Fee Paid</span></label></div>
              </div>
              {editing && (
                <div><label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option>ACTIVE</option><option>EXPIRED</option><option>SUSPENDED</option><option>PENDING</option>
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Issue'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
