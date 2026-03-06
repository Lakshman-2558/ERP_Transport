import { useState, useEffect } from 'react';
import { getRouteStudents, getDailyOilSummary, getOilSummaryByRange, getBranchTravel, getDashboardSummary } from '../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { FiFilter } from 'react-icons/fi';

const PIE_COLORS = ['#22c55e', '#16a34a', '#15803d', '#166534', '#14532d', '#4ade80', '#86efac', '#bbf7d0', '#059669', '#10b981'];
const BAR_COLOR = '#0d9488';

export default function Analytics() {
  const [routeStudents, setRouteStudents] = useState([]);
  const [oilSummary, setOilSummary] = useState([]);
  const [branchTravel, setBranchTravel] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [oilFrom, setOilFrom] = useState(() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().split('T')[0]; });
  const [oilTo, setOilTo] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [r1, r2, r3, r4] = await Promise.all([
        getRouteStudents(),
        getDailyOilSummary(),
        getBranchTravel(),
        getDashboardSummary()
      ]);
      setRouteStudents(r1.data);
      setOilSummary(r2.data);
      setBranchTravel(r3.data);
      setSummary(r4.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadOilByRange = async () => {
    try {
      const res = await getOilSummaryByRange(oilFrom, oilTo);
      setOilSummary(res.data);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  const pieData = routeStudents.map(r => ({ name: r.routeName, value: r.studentCount }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Analytics & Reports</h1>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <p className="text-blue-100 text-sm">Total Routes</p>
            <p className="text-3xl font-bold">{summary.totalRoutes}</p>
          </div>
          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <p className="text-green-100 text-sm">Total Fleet</p>
            <p className="text-3xl font-bold">{summary.totalFleet}</p>
          </div>
          <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <p className="text-orange-100 text-sm">Active Trips</p>
            <p className="text-3xl font-bold">{summary.activeTrips}</p>
          </div>
          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <p className="text-purple-100 text-sm">Active Bus Passes</p>
            <p className="text-3xl font-bold">{summary.activeBusPasses}</p>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Route-wise Student Distribution (Pie Chart) */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Route-wise Student Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-10">No data available</p>
          )}
        </div>

        {/* Fleet Oil Consumption (Bar Chart) */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-700">Fleet Oil Consumption (Daily)</h3>
          </div>
          <div className="flex gap-2 mb-4">
            <input type="date" value={oilFrom} onChange={e => setOilFrom(e.target.value)} className="input-field text-sm" />
            <input type="date" value={oilTo} onChange={e => setOilTo(e.target.value)} className="input-field text-sm" />
            <button onClick={loadOilByRange} className="btn-primary text-sm flex items-center gap-1"><FiFilter /> Filter</button>
          </div>
          {oilSummary.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={oilSummary}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fleetNumber" angle={-45} textAnchor="end" height={80} fontSize={12} />
                <YAxis label={{ value: 'Litres', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="totalLitres" fill={BAR_COLOR} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-10">No oil data available</p>
          )}
        </div>
      </div>

      {/* Branch-wise Travel Report Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Branch-wise Student Travel Report</h3>
        {branchTravel.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table-main">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Academic Year</th>
                  <th>Student Count</th>
                  <th>Total Fee Collected</th>
                </tr>
              </thead>
              <tbody>
                {branchTravel.map((row, i) => (
                  <tr key={i}>
                    <td className="font-medium">{row.branch}</td>
                    <td>{row.academicYear}</td>
                    <td>{row.studentCount}</td>
                    <td>₹{row.totalFee?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-400 py-6">No branch travel data available</p>
        )}
      </div>
    </div>
  );
}
