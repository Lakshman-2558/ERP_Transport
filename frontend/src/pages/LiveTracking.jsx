import { useState, useEffect, useRef } from 'react';
import { getActiveTrips } from '../services/api';
import { toast } from 'react-toastify';
import { FiMapPin, FiNavigation, FiRefreshCw } from 'react-icons/fi';

export default function LiveTracking() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchActiveTrips();
    intervalRef.current = setInterval(fetchActiveTrips, 10000); // refresh every 10s
    return () => clearInterval(intervalRef.current);
  }, []);

  const fetchActiveTrips = async () => {
    try {
      const res = await getActiveTrips();
      setTrips(res.data);
    } catch (e) {
      console.error('Failed to load active trips');
    } finally { setLoading(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Live Vehicle Tracking</h1>
        <button onClick={fetchActiveTrips} className="btn-secondary flex items-center gap-2"><FiRefreshCw /> Refresh</button>
      </div>

      {trips.length === 0 ? (
        <div className="text-center py-20">
          <FiNavigation size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">No Active Trips</h2>
          <p className="text-gray-400">No trips are currently in progress. Check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trip List */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="font-semibold text-gray-700 mb-2">Active Trips ({trips.length})</h3>
            {trips.map(trip => (
              <div
                key={trip.id}
                onClick={() => setSelectedTrip(trip)}
                className={`card cursor-pointer transition-all hover:shadow-md ${selectedTrip?.id === trip.id ? 'border-primary-500 border-2' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-primary-600">{trip.tripCode}</span>
                  <span className="status-badge status-in_progress">In Progress</span>
                </div>
                <p className="text-sm text-gray-600"><FiMapPin className="inline mr-1" />{trip.routeName}</p>
                <p className="text-sm text-gray-500">Fleet: {trip.fleetNumber}</p>
                <p className="text-sm text-gray-500">Driver: {trip.driverName} ({trip.driverPhone})</p>
                {trip.currentLatitude && trip.currentLongitude && (
                  <p className="text-xs text-green-600 mt-2">
                    📍 {trip.currentLatitude}, {trip.currentLongitude}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Map View */}
          <div className="lg:col-span-2">
            <div className="card h-[600px] flex items-center justify-center">
              {selectedTrip ? (
                <div className="w-full h-full">
                  <div className="bg-primary-50 p-4 rounded-lg mb-4">
                    <h3 className="font-semibold text-primary-800">
                      {selectedTrip.tripCode} - {selectedTrip.routeName}
                    </h3>
                    <p className="text-sm text-primary-600">
                      Fleet: {selectedTrip.fleetNumber} | Driver: {selectedTrip.driverName}
                    </p>
                  </div>

                  {selectedTrip.currentLatitude && selectedTrip.currentLongitude ? (
                    <div className="bg-gray-100 rounded-lg h-[450px] flex items-center justify-center relative overflow-hidden">
                      <iframe
                        width="100%"
                        height="100%"
                        style={{ border: 0, borderRadius: '8px' }}
                        loading="lazy"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(selectedTrip.currentLongitude) - 0.02}%2C${parseFloat(selectedTrip.currentLatitude) - 0.02}%2C${parseFloat(selectedTrip.currentLongitude) + 0.02}%2C${parseFloat(selectedTrip.currentLatitude) + 0.02}&layer=mapnik&marker=${selectedTrip.currentLatitude}%2C${selectedTrip.currentLongitude}`}
                      />
                    </div>
                  ) : (
                    <div className="bg-gray-100 rounded-lg h-[450px] flex items-center justify-center">
                      <div className="text-center">
                        <FiMapPin size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">Location data not yet available</p>
                        <p className="text-sm text-gray-400">Waiting for GPS update...</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center">
                  <FiNavigation size={48} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">Select a trip from the left to view its location</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
