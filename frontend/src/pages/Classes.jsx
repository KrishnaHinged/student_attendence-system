import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi';

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ class_name: '', section: '' });
  const [loading, setLoading] = useState(true);

  const fetchClasses = () => {
    setLoading(true);
    api.get('/classes')
      .then(({ data }) => setClasses(data.classes))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classes', form);
      toast.success('Class created');
      setShowModal(false);
      setForm({ class_name: '', section: '' });
      fetchClasses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create class');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this class?')) return;
    try {
      await api.delete(`/classes/${id}`);
      toast.success('Class deleted');
      fetchClasses();
    } catch (error) {
      toast.error('Failed to delete class');
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Classes</h1>
          <p className="text-sm md:text-base text-gray-500 mt-1">Manage classes and sections</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 self-start sm:self-auto text-sm md:text-base">
          <HiOutlinePlus /> Add Class
        </button>
      </div>

      {/* Classes Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <div key={cls.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <span className="text-emerald-600 font-bold text-lg">{cls.section}</span>
                </div>
                <button onClick={() => handleDelete(cls.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                  <HiOutlineTrash />
                </button>
              </div>
              <h3 className="text-lg font-semibold text-gray-800">{cls.class_name}</h3>
              <p className="text-sm text-gray-400">Section {cls.section}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-gray-500">{cls.students?.length || 0} Students</span>
                <span className="text-gray-500">{cls.subjects?.length || 0} Subjects</span>
              </div>
            </div>
          ))}
          {classes.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">No classes created yet</div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-6 md:p-8 w-full sm:max-w-md shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Create New Class</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
                <input type="text" value={form.class_name} onChange={(e) => setForm({ ...form, class_name: e.target.value })} className="input-field" placeholder="e.g., 10th Grade" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                <input type="text" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="input-field" placeholder="e.g., A" required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
