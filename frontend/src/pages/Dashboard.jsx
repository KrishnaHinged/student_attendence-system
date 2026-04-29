import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats } from '../redux/dashboardSlice';
import { connectSocket, getSocket } from '../services/socket';
import toast from 'react-hot-toast';
import {
  HiOutlineUsers,
  HiOutlineAcademicCap,
  HiOutlineClipboardCheck,
  HiOutlineChartBar,
} from 'react-icons/hi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#10b981', '#ef4444', '#f59e0b'];

export default function Dashboard() {
  const dispatch = useDispatch();
  const { stats, weeklyAttendance, loading } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);
  const [studentStats, setStudentStats] = useState(null);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  // If student, fetch personal stats
  useEffect(() => {
    if (user?.role === 'student' && user?.student?.id) {
      api.get(`/attendance/student/${user.student.id}`).then(({ data }) => {
        setStudentStats(data.stats);
      }).catch(() => {});
    }
  }, [user]);

  // Socket.io: real-time attendance notifications for students
  useEffect(() => {
    if (user?.role !== 'student') return;
    connectSocket();
    const socket = getSocket();
    if (!socket) return;

    const handleUpdate = (data) => {
      toast.success(`Attendance updated: ${data.status || 'refreshing...'}`);
      // Re-fetch student stats
      if (user?.student?.id) {
        api.get(`/attendance/student/${user.student.id}`).then(({ data: d }) => {
          setStudentStats(d.stats);
        }).catch(() => {});
      }
    };

    socket.on('attendance_updated', handleUpdate);
    return () => {
      socket.off('attendance_updated', handleUpdate);
    };
  }, [user]);

  // Transform weekly data for chart
  const chartData = weeklyAttendance.reduce((acc, item) => {
    const existing = acc.find(d => d.date === item.date);
    if (existing) {
      existing[item.status] = parseInt(item.count);
    } else {
      acc.push({ date: item.date, [item.status]: parseInt(item.count) });
    }
    return acc;
  }, []);

  const pieData = stats ? [
    { name: 'Present', value: stats.todayPresent || 0 },
    { name: 'Absent', value: stats.todayAbsent || 0 },
    { name: 'Late', value: stats.todayLate || 0 },
  ].filter(d => d.value > 0) : [];

  const statCards = user?.role === 'student' ? [
    { label: 'Total Classes', value: studentStats?.total || 0, icon: HiOutlineClipboardCheck, color: 'bg-blue-50 text-blue-600' },
    { label: 'Present', value: studentStats?.present || 0, icon: HiOutlineChartBar, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Absent', value: studentStats?.absent || 0, icon: HiOutlineUsers, color: 'bg-red-50 text-red-600' },
    { label: 'Attendance %', value: `${studentStats?.percentage || 0}%`, icon: HiOutlineAcademicCap, color: 'bg-amber-50 text-amber-600' },
  ] : user?.role === 'teacher' ? [
    { label: 'My Students', value: stats?.totalStudents || 0, icon: HiOutlineUsers, color: 'bg-blue-50 text-blue-600' },
    { label: 'My Classes', value: stats?.totalClasses || 0, icon: HiOutlineClipboardCheck, color: 'bg-amber-50 text-amber-600' },
    { label: 'Today\'s Attendance', value: `${stats?.todayPercentage || 0}%`, icon: HiOutlineChartBar, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Today Present', value: stats?.todayPresent || 0, icon: HiOutlineAcademicCap, color: 'bg-purple-50 text-purple-600' },
  ] : [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: HiOutlineUsers, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Teachers', value: stats?.totalTeachers || 0, icon: HiOutlineAcademicCap, color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Classes', value: stats?.totalClasses || 0, icon: HiOutlineClipboardCheck, color: 'bg-amber-50 text-amber-600' },
    { label: 'Today\'s Attendance', value: `${stats?.todayPercentage || 0}%`, icon: HiOutlineChartBar, color: 'bg-emerald-50 text-emerald-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">Welcome back, {user?.name}!</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon className="text-2xl" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {user?.role !== 'student' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Weekly Attendance Bar Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Weekly Attendance Overview</h3>
            <div className="overflow-x-auto -mx-2">
            <ResponsiveContainer width="100%" height={250} minWidth={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="present" fill="#10b981" radius={[4, 4, 0, 0]} name="Present" />
                <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} name="Absent" />
                <Bar dataKey="late" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Late" />
              </BarChart>
            </ResponsiveContainer>
            </div>
          </div>

          {/* Today's Breakdown Pie Chart */}
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Today&apos;s Breakdown</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-62.5 text-gray-400">
                No attendance data for today
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
