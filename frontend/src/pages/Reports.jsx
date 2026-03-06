import { useState, useEffect } from 'react';
import { getBranchTravel, getRouteStudents, getOilSummaryByRange, getMaintenanceReport, getStudentsWithoutPass } from '../services/api';
import { FiDownload, FiFilter, FiPrinter } from 'react-icons/fi';

const tabs = [
  { id: 'branch', label: 'Branch-wise Travel' },
  { id: 'route', label: 'Route-wise Students' },
  { id: 'nopass', label: 'Without Bus Pass' },
  { id: 'oil', label: 'Oil Consumption' },
  { id: 'maint', label: 'Maintenance Report' }
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('branch');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState(() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().split('T')[0]; });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => { loadData(); }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      let res;
      switch (activeTab) {
        case 'branch': res = await getBranchTravel(); break;
        case 'route': res = await getRouteStudents(); break;
        case 'nopass': res = await getStudentsWithoutPass(); break;
        case 'oil': res = await getOilSummaryByRange(dateFrom, dateTo); break;
        case 'maint': res = await getMaintenanceReport(); break;
      }
      setData(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handlePrint = () => {
    const printContent = document.getElementById('report-table');
    const win = window.open('', '', 'width=900,height=700');
    win.document.write(`<html><head><title>Report - ${tabs.find(t => t.id === activeTab)?.label}</title>
      <style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f5f5f5}</style>
    </head><body><h2>${tabs.find(t => t.id === activeTab)?.label}</h2>${printContent.outerHTML}</body></html>`);
    win.document.close(); win.print();
  };

  const handleCSV = () => {
    if (!data.length) return;
    const keys = Object.keys(data[0]);
    const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${row[k] ?? ''}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${activeTab}_report_${new Date().toISOString().split('T')[0]}.csv`; a.click();
  };

  const renderTable = () => {
    if (!data.length) return <p className="text-center text-gray-400 py-10">No data available for this report</p>;

    switch (activeTab) {
      case 'branch':
        return (
          <table id="report-table" className="table-main">
            <thead><tr><th>Branch</th><th>Academic Year</th><th>Student Count</th><th>Total Fee</th></tr></thead>
            <tbody>{data.map((r, i) => (
              <tr key={i}><td>{r.branch}</td><td>{r.academicYear}</td><td>{r.studentCount}</td><td>₹{r.totalFee?.toLocaleString()}</td></tr>
            ))}</tbody>
          </table>
        );
      case 'route':
        return (
          <table id="report-table" className="table-main">
            <thead><tr><th>Route Name</th><th>Student Count</th></tr></thead>
            <tbody>{data.map((r, i) => (
              <tr key={i}><td>{r.routeName}</td><td>{r.studentCount}</td></tr>
            ))}</tbody>
          </table>
        );
      case 'nopass':
        return (
          <table id="report-table" className="table-main">
            <thead><tr><th>Student ID</th><th>Name</th><th>Branch</th><th>Year</th><th>Phone</th><th>Email</th></tr></thead>
            <tbody>{data.map((r, i) => (
              <tr key={i}><td>{r.studentId || r.id}</td><td>{r.name || `${r.firstName || ''} ${r.lastName || ''}`}</td><td>{r.branch}</td><td>{r.academicYear}</td><td>{r.phone}</td><td>{r.email}</td></tr>
            ))}</tbody>
          </table>
        );
      case 'oil':
        return (
          <table id="report-table" className="table-main">
            <thead><tr><th>Fleet Number</th><th>Total Litres</th><th>Total Cost</th></tr></thead>
            <tbody>{data.map((r, i) => (
              <tr key={i}><td>{r.fleetNumber}</td><td>{r.totalLitres?.toFixed(2)}</td><td>₹{r.totalCost?.toLocaleString()}</td></tr>
            ))}</tbody>
          </table>
        );
      case 'maint':
        return (
          <table id="report-table" className="table-main">
            <thead><tr><th>Fleet Number</th><th>Maintenance Count</th><th>Total Cost</th></tr></thead>
            <tbody>{data.map((r, i) => (
              <tr key={i}><td>{r.fleetNumber}</td><td>{r.maintenanceCount}</td><td>₹{r.totalCost?.toLocaleString()}</td></tr>
            ))}</tbody>
          </table>
        );
      default: return null;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
        <div className="flex gap-2">
          <button onClick={handleCSV} className="btn-secondary flex items-center gap-1 text-sm"><FiDownload /> CSV</button>
          <button onClick={handlePrint} className="btn-secondary flex items-center gap-1 text-sm"><FiPrinter /> Print</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Date filter for oil */}
      {activeTab === 'oil' && (
        <div className="flex gap-2 mb-4 items-center">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input-field w-auto" />
          <span className="text-gray-500">to</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input-field w-auto" />
          <button onClick={loadData} className="btn-primary flex items-center gap-1"><FiFilter /> Filter</button>
        </div>
      )}

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
        ) : (
          <div className="overflow-x-auto">{renderTable()}</div>
        )}
      </div>
    </div>
  );
}
