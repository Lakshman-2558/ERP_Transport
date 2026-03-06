import { useState, useEffect } from 'react';
import { getMyBusPass } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { FiDownload, FiCreditCard, FiMapPin, FiCalendar, FiUser } from 'react-icons/fi';

export default function StudentBusPass() {
  const { user } = useAuth();
  const [pass, setPass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPass = async () => {
      try {
        const res = await getMyBusPass();
        setPass(res.data);
      } catch (e) {
        setError(e.response?.data?.message || 'No active bus pass found');
      } finally { setLoading(false); }
    };
    fetchPass();
  }, []);

  const handleDownload = () => {
    const svg = document.getElementById('bus-pass-card');
    if (!svg) return;
    // Simple print-based download
    const printWindow = window.open('', '', 'width=600,height=400');
    printWindow.document.write('<html><head><title>Bus Pass - ' + pass.passNumber + '</title>');
    printWindow.document.write('<style>body{font-family:Arial;padding:20px} .pass-card{border:2px solid #1d4ed8;border-radius:12px;padding:24px;max-width:500px;margin:auto} .header{background:#1d4ed8;color:white;padding:16px;border-radius:8px;text-align:center;margin-bottom:16px} .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee} .label{color:#666;font-size:14px} .value{font-weight:bold}</style></head><body>');
    printWindow.document.write('<div class="pass-card">');
    printWindow.document.write('<div class="header"><h2>🚌 University Transport</h2><h3>Digital Bus Pass</h3></div>');
    printWindow.document.write(`<div class="row"><span class="label">Pass Number:</span><span class="value">${pass.passNumber}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Student:</span><span class="value">${pass.studentName}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Roll No:</span><span class="value">${pass.studentRollNo}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Branch:</span><span class="value">${pass.branch}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Route:</span><span class="value">${pass.routeName}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Boarding Stop:</span><span class="value">${pass.boardingStopName || 'N/A'}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Valid:</span><span class="value">${pass.issueDate} to ${pass.expiryDate}</span></div>`);
    printWindow.document.write(`<div class="row"><span class="label">Status:</span><span class="value" style="color:green">${pass.status}</span></div>`);
    printWindow.document.write('</div></body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  if (error) return (
    <div className="text-center py-20">
      <FiCreditCard size={48} className="mx-auto text-gray-300 mb-4" />
      <h2 className="text-xl font-semibold text-gray-600 mb-2">No Active Bus Pass</h2>
      <p className="text-gray-400">{error}</p>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Digital Bus Pass</h1>
        <button onClick={handleDownload} className="btn-primary flex items-center gap-2"><FiDownload /> Download Pass</button>
      </div>

      <div className="max-w-lg mx-auto" id="bus-pass-card">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-primary-600">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-700 to-primary-500 text-white p-6 text-center">
            <h2 className="text-2xl font-bold">🚌 University Transport</h2>
            <p className="text-primary-100 mt-1">Digital Bus Pass</p>
          </div>

          <div className="p-6">
            {/* QR Code */}
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-white rounded-xl shadow-inner border">
                <QRCodeSVG value={pass.qrCodeData || pass.passNumber} size={150} />
              </div>
            </div>

            {/* Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 flex items-center gap-2"><FiCreditCard /> Pass Number</span>
                <span className="font-bold text-gray-800">{pass.passNumber}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 flex items-center gap-2"><FiUser /> Student</span>
                <span className="font-bold text-gray-800">{pass.studentName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Roll No</span>
                <span className="font-medium text-gray-800">{pass.studentRollNo}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Branch</span>
                <span className="font-medium text-gray-800">{pass.branch}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 flex items-center gap-2"><FiMapPin /> Route</span>
                <span className="font-bold text-primary-600">{pass.routeName}</span>
              </div>
              {pass.boardingStopName && (
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">Boarding Stop</span>
                  <span className="font-medium text-gray-800">{pass.boardingStopName}</span>
                </div>
              )}
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500 flex items-center gap-2"><FiCalendar /> Validity</span>
                <span className="font-medium text-gray-800">{pass.issueDate} → {pass.expiryDate}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-500">Status</span>
                <span className={`status-badge status-${pass.status.toLowerCase()}`}>{pass.status}</span>
              </div>
            </div>

            {/* Fee */}
            {pass.feeAmount && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg text-center">
                <span className="text-green-700 font-medium">Fee: ₹{pass.feeAmount}</span>
                {pass.feePaid && <span className="ml-2 text-green-600">✓ Paid</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
