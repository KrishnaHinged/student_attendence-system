import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function MyAttendance() {
  const { user } = useSelector((state) => state.auth);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState(null);
  const [subjectStats, setSubjectStats] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    if (!user?.student?.id) return;
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    api.get(`/attendance/student/${user.student.id}`, { params }).then(({ data }) => {
      setAttendance(data.attendance);
      setStats(data.stats);
      setSubjectStats(data.subjectStats || []);
    }).catch(() => {});
  }, [user, from, to]);

  // Monthly summary for chart
  const monthlyMap = {};
  attendance.forEach((a) => {
    const month = a.date.substring(0, 7);
    if (!monthlyMap[month]) monthlyMap[month] = { month, present: 0, absent: 0, late: 0 };
    monthlyMap[month][a.status]++;
  });
  const chartData = Object.values(monthlyMap);

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">My Attendance</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">View your attendance history</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
          <div className="stat-card text-center">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-sm text-gray-500">Present</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-sm text-gray-500">Absent</p>
            <p className="text-2xl font-bold text-red-500">{stats.absent}</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-sm text-gray-500">Late</p>
            <p className="text-2xl font-bold text-amber-500">{stats.late}</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-sm text-gray-500">Percentage</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.percentage}%</p>
          </div>
        </div>
      )}

      {/* Subject-wise Breakdown */}
      {subjectStats.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Subject-wise Attendance</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjectStats.map((ss) => (
              <div key={ss.subject_id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800">{ss.subject_name}</h4>
                  <span className={`text-lg font-bold ${ss.percentage >= 75 ? 'text-emerald-600' : ss.percentage >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                    {ss.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                  <div
                    className={`h-2 rounded-full ${ss.percentage >= 75 ? 'bg-emerald-500' : ss.percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${ss.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>P: {ss.present}</span>
                  <span>A: {ss.absent}</span>
                  <span>L: {ss.late}</span>
                  <span>Total: {ss.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
        <div className="flex gap-3 md:gap-4 flex-col sm:flex-row">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-field" />
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Monthly Overview</h3>
          <div className="overflow-x-auto -mx-2">
          <ResponsiveContainer width="100%" height={250} minWidth={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="present" fill="#10b981" radius={[4, 4, 0, 0]} name="Present" />
              <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} name="Absent" />
              <Bar dataKey="late" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Late" />
            </BarChart>
          </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      <div className="table-container">
        {/* Desktop table */}
        <table className="w-full hidden md:table">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Date</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Class</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Subject</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((a) => (
              <tr key={a.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3 text-sm text-gray-700">{a.date}</td>
                <td className="px-6 py-3 text-sm text-gray-500">{a.class?.class_name} {a.class?.section}</td>
                <td className="px-6 py-3 text-sm text-gray-500">{a.subject?.subject_name || '-'}</td>
                <td className="px-6 py-3">
                  <span className={`badge-${a.status}`}>{a.status}</span>
                </td>
              </tr>
            ))}
            {attendance.length === 0 && (
              <tr><td colSpan="4" className="text-center py-8 text-gray-400">No attendance records</td></tr>
            )}
          </tbody>
        </table>
        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-50">
          {attendance.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">{a.date}</p>
                <p className="text-xs text-gray-400">{a.class?.class_name} {a.class?.section} &middot; {a.subject?.subject_name || '-'}</p>
              </div>
              <span className={`badge-${a.status}`}>{a.status}</span>
            </div>
          ))}
          {attendance.length === 0 && (
            <div className="text-center py-8 text-gray-400">No attendance records</div>
          )}
        </div>
      </div>
    </div>
  );
}
