import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { connectSocket, getSocket } from '../services/socket';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineX, HiOutlineClock, HiOutlineDownload } from 'react-icons/hi';

export default function Attendance() {
  const { user } = useSelector((state) => state.auth);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [existingAttendance, setExistingAttendance] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [saving, setSaving] = useState(false);

  // Load classes
  useEffect(() => {
    api.get('/classes').then(({ data }) => setClasses(data.classes)).catch(() => {});
  }, []);

  // When class changes → fetch subjects for THAT class + students
  useEffect(() => {
    if (!selectedClass) {
      setSubjects([]);
      setSelectedSubject('');
      setStudents([]);
      setRecords({});
      setExistingAttendance([]);
      return;
    }

    // Fetch subjects assigned to this class
    api.get(`/classes/${selectedClass}/subjects`)
      .then(({ data }) => setSubjects(data.subjects || []))
      .catch(() => setSubjects([]));

    // Fetch students in this class
    api.get(`/classes/${selectedClass}`).then(({ data }) => {
      setStudents(data.class.students || []);
      const initial = {};
      (data.class.students || []).forEach((s) => {
        initial[s.id] = 'present';
      });
      setRecords(initial);
    }).catch(() => {});

    setSelectedSubject('');
    setExistingAttendance([]);
  }, [selectedClass]);

  // Load existing attendance when class + subject + date are all selected
  useEffect(() => {
    if (!selectedClass || !selectedSubject || !date) {
      setExistingAttendance([]);
      return;
    }
    api.get(`/attendance/class/${selectedClass}`, {
      params: { date, subject_id: selectedSubject },
    }).then(({ data }) => {
      setExistingAttendance(data.attendance);
      setRecords((prev) => {
        const filled = { ...prev };
        data.attendance.forEach((a) => {
          filled[a.student_id] = a.status;
        });
        return filled;
      });
    }).catch(() => {});
  }, [selectedClass, selectedSubject, date]);

  // Socket.io for real-time updates
  useEffect(() => {
    connectSocket();
    const socket = getSocket();
    if (socket && selectedClass) {
      socket.emit('join_class', selectedClass);
      socket.on('attendance_updated', (data) => {
        if (data.class_id === parseInt(selectedClass)) {
          toast.success('Attendance updated in real-time!');
          if (selectedSubject && date) {
            api.get(`/attendance/class/${selectedClass}`, {
              params: { date, subject_id: selectedSubject },
            }).then(({ data: d }) => {
              setExistingAttendance(d.attendance);
            }).catch(() => {});
          }
        }
      });

      return () => {
        socket.emit('leave_class', selectedClass);
        socket.off('attendance_updated');
      };
    }
  }, [selectedClass, date, selectedSubject]);

  const handleStatusChange = (studentId, status) => {
    setRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((s) => { updated[s.id] = status; });
    setRecords(updated);
  };

  const handleSave = async () => {
    if (!selectedClass) { toast.error('Select a class'); return; }
    if (!selectedSubject) { toast.error('Select a subject'); return; }
    if (!date) { toast.error('Select a date'); return; }

    setSaving(true);
    try {
      const attendanceRecords = Object.entries(records).map(([student_id, status]) => ({
        student_id: parseInt(student_id),
        status,
      }));

      await api.post('/attendance/mark', {
        class_id: parseInt(selectedClass),
        subject_id: parseInt(selectedSubject),
        date,
        records: attendanceRecords,
      });

      toast.success('Attendance saved!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    }
    setSaving(false);
  };

  const handleExport = async () => {
    try {
      const params = {};
      if (selectedClass) params.class_id = selectedClass;
      params.from = date;
      params.to = date;
      const { data } = await api.get('/attendance/export', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'attendance.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to export');
    }
  };

  const statusButton = (studentId, status, icon, label, activeColor) => (
    <button
      onClick={() => handleStatusChange(studentId, status)}
      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
        records[studentId] === status
          ? activeColor
          : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Attendance</h1>
          <p className="text-sm md:text-base text-gray-500 mt-1">Mark and view attendance records</p>
        </div>
        <button onClick={handleExport} className="btn-secondary flex items-center gap-2 self-start sm:self-auto text-sm md:text-base">
          <HiOutlineDownload /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input-field"
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.class_name} - {c.section}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="input-field"
              disabled={!selectedClass}
            >
              <option value="">
                {!selectedClass ? 'Select class first' : subjects.length === 0 ? 'No subjects assigned' : 'Select Subject'}
              </option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_name} {s.teacher_name ? `(${s.teacher_name})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="flex items-end">
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => handleMarkAll('present')}
                className="btn-primary text-sm flex-1 sm:flex-none"
                disabled={!selectedSubject}
              >
                All Present
              </button>
              <button
                onClick={() => handleMarkAll('absent')}
                className="btn-danger text-sm flex-1 sm:flex-none"
                disabled={!selectedSubject}
              >
                All Absent
              </button>
            </div>
          </div>
        </div>

        {selectedClass && subjects.length === 0 && (
          <div className="mt-4 p-3 bg-amber-50 rounded-xl text-sm text-amber-700">
            No subjects assigned to this class. Ask an admin to assign subjects first.
          </div>
        )}
      </div>

      {/* Student List — only show when class AND subject are selected */}
      {selectedClass && selectedSubject && students.length > 0 ? (
        <div className="table-container">
          {/* Desktop table */}
          <table className="w-full hidden md:table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">#</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Student</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Roll No</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => (
                <tr key={student.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-4 text-sm text-gray-500">{idx + 1}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-600 font-semibold text-xs">
                          {student.user?.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{student.user?.name}</p>
                        <p className="text-xs text-gray-400">{student.user?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{student.roll_number}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {statusButton(student.id, 'present', <HiOutlineCheck />, 'Present', 'bg-emerald-100 text-emerald-700')}
                      {statusButton(student.id, 'absent', <HiOutlineX />, 'Absent', 'bg-red-100 text-red-700')}
                      {statusButton(student.id, 'late', <HiOutlineClock />, 'Late', 'bg-amber-100 text-amber-700')}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile card layout */}
          <div className="md:hidden divide-y divide-gray-50">
            {students.map((student, idx) => (
              <div key={student.id} className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-emerald-600 font-semibold text-sm">
                      {student.user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{student.user?.name}</p>
                    <p className="text-xs text-gray-400">Roll: {student.roll_number}</p>
                  </div>
                  <span className="text-xs text-gray-400">#{idx + 1}</span>
                </div>
                <div className="flex gap-2">
                  {statusButton(student.id, 'present', <HiOutlineCheck />, 'Present', 'bg-emerald-100 text-emerald-700')}
                  {statusButton(student.id, 'absent', <HiOutlineX />, 'Absent', 'bg-red-100 text-red-700')}
                  {statusButton(student.id, 'late', <HiOutlineClock />, 'Late', 'bg-amber-100 text-amber-700')}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary disabled:opacity-50 w-full sm:w-auto"
            >
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>
      ) : selectedClass && selectedSubject ? (
        <div className="text-center py-12 text-gray-400">
          No students found in this class
        </div>
      ) : selectedClass && !selectedSubject ? (
        <div className="text-center py-12 text-gray-400">
          Select a subject to mark attendance
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          Select a class to get started
        </div>
      )}

      {/* Existing Attendance View */}
      {existingAttendance.length > 0 && (
        <div className="table-container">
          <div className="p-4 md:p-6 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Attendance Records for {date}</h3>
          </div>
          {/* Desktop */}
          <table className="w-full hidden md:table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Student</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Subject</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {existingAttendance.map((a) => (
                <tr key={a.id} className="border-b border-gray-50">
                  <td className="px-6 py-3 text-sm">{a.student?.user?.name}</td>
                  <td className="px-6 py-3 text-sm text-gray-500">{a.subject?.subject_name || '-'}</td>
                  <td className="px-6 py-3">
                    <span className={`badge-${a.status}`}>{a.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Mobile */}
          <div className="md:hidden divide-y divide-gray-50">
            {existingAttendance.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">{a.student?.user?.name}</p>
                  <p className="text-xs text-gray-400">{a.subject?.subject_name || '-'}</p>
                </div>
                <span className={`badge-${a.status}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
