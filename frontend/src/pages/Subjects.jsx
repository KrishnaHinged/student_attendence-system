import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineLink } from 'react-icons/hi';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classSubjects, setClassSubjects] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [form, setForm] = useState({ subject_name: '' });
  const [assignForm, setAssignForm] = useState({ class_id: '', subject_ids: [], teacher_id: '' });

  const fetchSubjects = () => {
    api.get('/classes/subjects/all').then(({ data }) => setSubjects(data.subjects)).catch(() => {});
  };

  const fetchClasses = () => {
    api.get('/classes').then(({ data }) => setClasses(data.classes)).catch(() => {});
  };

  const fetchTeachers = () => {
    api.get('/users?role=teacher').then(({ data }) => setTeachers(data.users || [])).catch(() => setTeachers([]));
  };

  const fetchClassSubjects = () => {
    api.get('/classes/class-subjects/all').then(({ data }) => setClassSubjects(data.classSubjects || [])).catch(() => {});
  };

  useEffect(() => {
    fetchSubjects();
    fetchClasses();
    fetchTeachers();
    fetchClassSubjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classes/subjects', form);
      toast.success('Subject created');
      setShowCreateModal(false);
      setForm({ subject_name: '' });
      fetchSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create subject');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (assignForm.subject_ids.length === 0) {
      toast.error('Select at least one subject');
      return;
    }
    try {
      const { data } = await api.post('/classes/subjects/assign', {
        class_id: parseInt(assignForm.class_id),
        subject_ids: assignForm.subject_ids.map(Number),
        teacher_id: assignForm.teacher_id ? parseInt(assignForm.teacher_id) : null,
      });
      toast.success(data.message);
      setShowAssignModal(false);
      setAssignForm({ class_id: '', subject_ids: [], teacher_id: '' });
      fetchClassSubjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign');
    }
  };

  const toggleSubjectSelection = (id) => {
    setAssignForm((prev) => {
      const ids = prev.subject_ids.includes(id)
        ? prev.subject_ids.filter((x) => x !== id)
        : [...prev.subject_ids, id];
      return { ...prev, subject_ids: ids };
    });
  };

  const handleDeleteSubject = async (id) => {
    if (!confirm('Delete this subject? It will also remove all class assignments.')) return;
    try {
      await api.delete(`/classes/subjects/${id}`);
      toast.success('Subject deleted');
      fetchSubjects();
      fetchClassSubjects();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleRemoveAssignment = async (id) => {
    try {
      await api.delete(`/classes/class-subjects/${id}`);
      toast.success('Assignment removed');
      fetchClassSubjects();
    } catch {
      toast.error('Failed to remove');
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Subjects</h1>
          <p className="text-sm md:text-base text-gray-500 mt-1">Manage subjects and class assignments</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAssignModal(true)} className="btn-secondary flex items-center gap-2 text-sm md:text-base">
            <HiOutlineLink /> Assign
          </button>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2 text-sm md:text-base">
            <HiOutlinePlus /> New Subject
          </button>
        </div>
      </div>

      {/* Subject Cards */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">All Subjects</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                  <span className="text-blue-600 font-bold">{s.subject_name.charAt(0)}</span>
                </div>
                <h3 className="font-semibold text-gray-800">{s.subject_name}</h3>
              </div>
              <button onClick={() => handleDeleteSubject(s.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                <HiOutlineTrash className="w-5 h-5" />
              </button>
            </div>
          ))}
          {subjects.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">No subjects yet</div>
          )}
        </div>
      </div>

      {/* Class-Subject Assignments Table */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Class-Subject Assignments</h2>
        <div className="table-container">
          {/* Desktop table */}
          <table className="w-full hidden md:table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Class</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Subject</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Teacher</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classSubjects.map((cs) => (
                <tr key={cs.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-3 text-sm text-gray-700">
                    {cs.class?.class_name} - {cs.class?.section}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700">{cs.subject?.subject_name}</td>
                  <td className="px-6 py-3 text-sm text-gray-500">{cs.teacher?.user?.name || 'Unassigned'}</td>
                  <td className="px-6 py-3">
                    <button onClick={() => handleRemoveAssignment(cs.id)} className="text-red-500 hover:text-red-700 text-sm">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {classSubjects.length === 0 && (
                <tr><td colSpan="4" className="text-center py-8 text-gray-400">No assignments yet. Assign subjects to classes above.</td></tr>
              )}
            </tbody>
          </table>
          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-50">
            {classSubjects.map((cs) => (
              <div key={cs.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">{cs.class?.class_name} - {cs.class?.section}</p>
                  <p className="text-xs text-gray-500">{cs.subject?.subject_name} &middot; {cs.teacher?.user?.name || 'Unassigned'}</p>
                </div>
                <button onClick={() => handleRemoveAssignment(cs.id)} className="text-red-500 hover:text-red-700 text-xs shrink-0">
                  Remove
                </button>
              </div>
            ))}
            {classSubjects.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">No assignments yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Create Subject Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-6 md:p-8 w-full sm:max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Create Subject</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
                <input type="text" value={form.subject_name} onChange={(e) => setForm({ ...form, subject_name: e.target.value })} className="input-field" placeholder="e.g., Mathematics" required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">Create</button>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign to Class Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-6 md:p-8 w-full sm:max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Assign Subject to Class</h3>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                <select value={assignForm.class_id} onChange={(e) => setAssignForm({ ...assignForm, class_id: e.target.value })} className="input-field" required>
                  <option value="">Select Class</option>
                  {classes.map((c) => <option key={c.id} value={c.id}>{c.class_name} - {c.section}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subjects</label>
                <div className="border border-gray-200 rounded-xl max-h-48 overflow-y-auto p-2 space-y-1">
                  {subjects.length === 0 && <p className="text-sm text-gray-400 p-2">No subjects created yet</p>}
                  {subjects.map((s) => (
                    <label key={s.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                      assignForm.subject_ids.includes(String(s.id)) ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        checked={assignForm.subject_ids.includes(String(s.id))}
                        onChange={() => toggleSubjectSelection(String(s.id))}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm">{s.subject_name}</span>
                    </label>
                  ))}
                </div>
                {assignForm.subject_ids.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">{assignForm.subject_ids.length} subject(s) selected</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher (optional)</label>
                <select value={assignForm.teacher_id} onChange={(e) => setAssignForm({ ...assignForm, teacher_id: e.target.value })} className="input-field">
                  <option value="">No teacher</option>
                  {teachers.map((t) => <option key={t.id} value={t.teacher?.id || t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">Assign</button>
                <button type="button" onClick={() => setShowAssignModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
