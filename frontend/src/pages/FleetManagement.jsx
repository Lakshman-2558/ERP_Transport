import { useState, useEffect } from 'react';
import { getFleets, createFleet, updateFleet, getOilConsumption, addOilConsumption, getMaintenance, addMaintenance, getRenewalReminders } from '../services/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiDroplet, FiTool, FiAlertTriangle, FiTruck } from 'react-icons/fi';

export default function FleetManagement() {
  const [fleets, setFleets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [activeTab, setActiveTab] = useState('fleets');
  const [selectedFleet, setSelectedFleet] = useState(null);
  const [oilRecords, setOilRecords] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [showOilForm, setShowOilForm] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);

  const [form, setForm] = useState({
    fleetNumber: '', vehicleRegistrationNo: '', vehicleType: 'BUS', make: '', model: '',
    yearOfManufacture: '', seatingCapacity: '', fuelType: 'DIESEL',
    insuranceExpiryDate: '', pollutionCertificateExpiry: '', roadTaxExpiryDate: '', fitnessCertificateExpiry: ''
  });

  const [oilForm, setOilForm] = useState({ fleetId: '', consumptionDate: '', litersConsumed: '', costPerLiter: '', odometerReading: '', remarks: '' });
  const [maintenanceForm, setMaintenanceForm] = useState({ fleetId: '', maintenanceType: 'SERVICE', description: '', maintenanceDate: '', cost: '', vendorName: '', nextServiceDate: '' });

  useEffect(() => { fetchFleets(); fetchRenewals(); }, []);

  const fetchFleets = async () => { try { const res = await getFleets(); setFleets(res.data); } catch(e) { toast.error('Failed to load fleets'); } finally { setLoading(false); } };
  const fetchRenewals = async () => { try { const res = await getRenewalReminders(); setRenewals(res.data); } catch(e) {} };

  const handleFleetSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await updateFleet(editing.id, form); toast.success('Fleet updated'); }
      else { await createFleet(form); toast.success('Fleet created'); }
      setShowForm(false); setEditing(null); fetchFleets();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const viewFleetDetails = async (fleet) => {
    setSelectedFleet(fleet);
    try {
      const [oilRes, maintRes] = await Promise.all([getOilConsumption(fleet.id), getMaintenance(fleet.id)]);
      setOilRecords(oilRes.data);
      setMaintenanceRecords(maintRes.data);
    } catch(e) { toast.error('Failed to load fleet details'); }
  };

  const handleOilSubmit = async (e) => {
    e.preventDefault();
    try {
      oilForm.fleetId = selectedFleet.id;
      await addOilConsumption(oilForm);
      toast.success('Oil consumption recorded');
      setShowOilForm(false);
      const res = await getOilConsumption(selectedFleet.id);
      setOilRecords(res.data);
    } catch (e) { toast.error('Failed to add record'); }
  };

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    try {
      maintenanceForm.fleetId = selectedFleet.id;
      await addMaintenance(maintenanceForm);
      toast.success('Maintenance recorded');
      setShowMaintenanceForm(false);
      const res = await getMaintenance(selectedFleet.id);
      setMaintenanceRecords(res.data);
    } catch (e) { toast.error('Failed to add record'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Fleet Management</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); }} className="btn-primary flex items-center gap-2"><FiPlus /> Add Fleet</button>
      </div>

      {/* Renewal Alerts */}
      {renewals.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
          <div className="flex items-center gap-2 mb-2"><FiAlertTriangle className="text-orange-600" /><h3 className="font-semibold text-orange-800">Upcoming Renewals (Next 15 Days)</h3></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {renewals.map((r, i) => (
              <div key={i} className="bg-white p-3 rounded-lg border border-orange-100">
                <p className="font-medium text-gray-800">{r.fleetNumber} - {r.renewalType.replace(/_/g, ' ')}</p>
                <p className="text-sm text-gray-500">{r.vehicleRegistrationNo}</p>
                <p className="text-sm text-orange-600 font-medium">{r.daysRemaining} days remaining (Expires: {r.expiryDate})</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['fleets', 'details'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg font-medium ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {tab === 'fleets' ? 'All Fleets' : 'Fleet Details'}
          </button>
        ))}
      </div>

      {activeTab === 'fleets' && (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead><tr>
              <th className="table-header">Fleet #</th><th className="table-header">Reg. No</th>
              <th className="table-header">Type</th><th className="table-header">Make/Model</th>
              <th className="table-header">Capacity</th><th className="table-header">Status</th>
              <th className="table-header">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {fleets.map(fleet => (
                <tr key={fleet.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => { viewFleetDetails(fleet); setActiveTab('details'); }}>
                  <td className="table-cell font-medium"><div className="flex items-center gap-2"><FiTruck className="text-green-600" />{fleet.fleetNumber}</div></td>
                  <td className="table-cell">{fleet.vehicleRegistrationNo}</td>
                  <td className="table-cell">{fleet.vehicleType}</td>
                  <td className="table-cell">{fleet.make} {fleet.model}</td>
                  <td className="table-cell">{fleet.seatingCapacity}</td>
                  <td className="table-cell"><span className={`status-badge status-${fleet.status.toLowerCase()}`}>{fleet.status}</span></td>
                  <td className="table-cell">
                    <button onClick={(e) => { e.stopPropagation(); setEditing(fleet); setForm(fleet); setShowForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><FiEdit2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'details' && selectedFleet && (
        <div>
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-2">{selectedFleet.fleetNumber} - {selectedFleet.vehicleRegistrationNo}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><span className="text-gray-500">Type:</span> <span className="font-medium">{selectedFleet.vehicleType}</span></div>
              <div><span className="text-gray-500">Make:</span> <span className="font-medium">{selectedFleet.make} {selectedFleet.model}</span></div>
              <div><span className="text-gray-500">Insurance Exp:</span> <span className="font-medium">{selectedFleet.insuranceExpiryDate}</span></div>
              <div><span className="text-gray-500">Pollution Exp:</span> <span className="font-medium">{selectedFleet.pollutionCertificateExpiry}</span></div>
              <div><span className="text-gray-500">Road Tax Exp:</span> <span className="font-medium">{selectedFleet.roadTaxExpiryDate}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className={`status-badge status-${selectedFleet.status.toLowerCase()}`}>{selectedFleet.status}</span></div>
            </div>
          </div>

          {/* Oil Consumption */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2"><FiDroplet className="text-blue-600" /> Oil Consumption</h3>
              <button onClick={() => { setShowOilForm(true); setOilForm({ ...oilForm, fleetId: selectedFleet.id }); }} className="btn-primary text-sm flex items-center gap-1"><FiPlus /> Add Record</button>
            </div>
            <table className="w-full">
              <thead><tr><th className="table-header">Date</th><th className="table-header">Liters</th><th className="table-header">Cost/L</th><th className="table-header">Total Cost</th><th className="table-header">Odometer</th><th className="table-header">Remarks</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {oilRecords.map(r => (
                  <tr key={r.id}><td className="table-cell">{r.consumptionDate}</td><td className="table-cell">{r.litersConsumed}</td><td className="table-cell">₹{r.costPerLiter}</td><td className="table-cell font-medium">₹{r.totalCost}</td><td className="table-cell">{r.odometerReading}</td><td className="table-cell">{r.remarks}</td></tr>
                ))}
              </tbody>
            </table>
            {oilRecords.length === 0 && <p className="text-center py-6 text-gray-400">No records</p>}
          </div>

          {/* Maintenance */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2"><FiTool className="text-orange-600" /> Maintenance Records</h3>
              <button onClick={() => { setShowMaintenanceForm(true); setMaintenanceForm({ ...maintenanceForm, fleetId: selectedFleet.id }); }} className="btn-primary text-sm flex items-center gap-1"><FiPlus /> Add Record</button>
            </div>
            <table className="w-full">
              <thead><tr><th className="table-header">Date</th><th className="table-header">Type</th><th className="table-header">Description</th><th className="table-header">Cost</th><th className="table-header">Vendor</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {maintenanceRecords.map(r => (
                  <tr key={r.id}><td className="table-cell">{r.maintenanceDate}</td><td className="table-cell"><span className="status-badge bg-blue-100 text-blue-800">{r.maintenanceType}</span></td><td className="table-cell">{r.description}</td><td className="table-cell font-medium">₹{r.cost}</td><td className="table-cell">{r.vendorName}</td></tr>
                ))}
              </tbody>
            </table>
            {maintenanceRecords.length === 0 && <p className="text-center py-6 text-gray-400">No records</p>}
          </div>
        </div>
      )}

      {/* Fleet Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editing ? 'Edit Fleet' : 'Create Fleet'}</h2>
            <form onSubmit={handleFleetSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Fleet Number</label><input className="form-input" value={form.fleetNumber} onChange={e => setForm({...form, fleetNumber: e.target.value})} required disabled={!!editing} /></div>
                <div><label className="form-label">Registration No</label><input className="form-input" value={form.vehicleRegistrationNo} onChange={e => setForm({...form, vehicleRegistrationNo: e.target.value})} required disabled={!!editing} /></div>
                <div><label className="form-label">Vehicle Type</label><select className="form-input" value={form.vehicleType} onChange={e => setForm({...form, vehicleType: e.target.value})}><option>BUS</option><option>MINI_BUS</option><option>VAN</option></select></div>
                <div><label className="form-label">Fuel Type</label><select className="form-input" value={form.fuelType} onChange={e => setForm({...form, fuelType: e.target.value})}><option>DIESEL</option><option>PETROL</option><option>CNG</option><option>ELECTRIC</option></select></div>
                <div><label className="form-label">Make</label><input className="form-input" value={form.make} onChange={e => setForm({...form, make: e.target.value})} /></div>
                <div><label className="form-label">Model</label><input className="form-input" value={form.model} onChange={e => setForm({...form, model: e.target.value})} /></div>
                <div><label className="form-label">Year</label><input type="number" className="form-input" value={form.yearOfManufacture} onChange={e => setForm({...form, yearOfManufacture: e.target.value})} /></div>
                <div><label className="form-label">Seating Capacity</label><input type="number" className="form-input" value={form.seatingCapacity} onChange={e => setForm({...form, seatingCapacity: e.target.value})} required /></div>
                <div><label className="form-label">Insurance Expiry</label><input type="date" className="form-input" value={form.insuranceExpiryDate} onChange={e => setForm({...form, insuranceExpiryDate: e.target.value})} /></div>
                <div><label className="form-label">Pollution Cert. Expiry</label><input type="date" className="form-input" value={form.pollutionCertificateExpiry} onChange={e => setForm({...form, pollutionCertificateExpiry: e.target.value})} /></div>
                <div><label className="form-label">Road Tax Expiry</label><input type="date" className="form-input" value={form.roadTaxExpiryDate} onChange={e => setForm({...form, roadTaxExpiryDate: e.target.value})} /></div>
                <div><label className="form-label">Fitness Cert. Expiry</label><input type="date" className="form-input" value={form.fitnessCertificateExpiry} onChange={e => setForm({...form, fitnessCertificateExpiry: e.target.value})} /></div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Oil Form Modal */}
      {showOilForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Oil Consumption</h2>
            <form onSubmit={handleOilSubmit} className="space-y-4">
              <div><label className="form-label">Date</label><input type="date" className="form-input" value={oilForm.consumptionDate} onChange={e => setOilForm({...oilForm, consumptionDate: e.target.value})} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="form-label">Liters</label><input type="number" step="0.01" className="form-input" value={oilForm.litersConsumed} onChange={e => setOilForm({...oilForm, litersConsumed: e.target.value})} required /></div>
                <div><label className="form-label">Cost/Liter (₹)</label><input type="number" step="0.01" className="form-input" value={oilForm.costPerLiter} onChange={e => setOilForm({...oilForm, costPerLiter: e.target.value})} required /></div>
              </div>
              <div><label className="form-label">Odometer</label><input type="number" step="0.01" className="form-input" value={oilForm.odometerReading} onChange={e => setOilForm({...oilForm, odometerReading: e.target.value})} /></div>
              <div><label className="form-label">Remarks</label><input className="form-input" value={oilForm.remarks} onChange={e => setOilForm({...oilForm, remarks: e.target.value})} /></div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowOilForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Maintenance Form Modal */}
      {showMaintenanceForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Maintenance Record</h2>
            <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
              <div><label className="form-label">Type</label><select className="form-input" value={maintenanceForm.maintenanceType} onChange={e => setMaintenanceForm({...maintenanceForm, maintenanceType: e.target.value})}><option>REPAIR</option><option>SERVICE</option><option>TYRE_CHANGE</option><option>BATTERY</option><option>ENGINE</option><option>BODY_WORK</option><option>OTHER</option></select></div>
              <div><label className="form-label">Date</label><input type="date" className="form-input" value={maintenanceForm.maintenanceDate} onChange={e => setMaintenanceForm({...maintenanceForm, maintenanceDate: e.target.value})} required /></div>
              <div><label className="form-label">Description</label><textarea className="form-input" value={maintenanceForm.description} onChange={e => setMaintenanceForm({...maintenanceForm, description: e.target.value})} /></div>
              <div><label className="form-label">Cost (₹)</label><input type="number" step="0.01" className="form-input" value={maintenanceForm.cost} onChange={e => setMaintenanceForm({...maintenanceForm, cost: e.target.value})} required /></div>
              <div><label className="form-label">Vendor</label><input className="form-input" value={maintenanceForm.vendorName} onChange={e => setMaintenanceForm({...maintenanceForm, vendorName: e.target.value})} /></div>
              <div><label className="form-label">Next Service Date</label><input type="date" className="form-input" value={maintenanceForm.nextServiceDate} onChange={e => setMaintenanceForm({...maintenanceForm, nextServiceDate: e.target.value})} /></div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowMaintenanceForm(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
