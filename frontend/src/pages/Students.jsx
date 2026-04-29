import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineSearch, HiOutlinePencil } from 'react-icons/hi';

export default function Students() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', class_id: '', roll_number: '' });
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    api.get('/users', { params: { search } })
      .then(({ data }) => setUsers(data.users))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [search]);
  useEffect(() => {
    api.get('/classes').then(({ data }) => setClasses(data.classes)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, form);
        toast.success('User updated');
      } else {
        await api.post('/users', form);
        toast.success('User created');
      }
      setShowModal(false);
      setEditingUser(null);
      setForm({ name: '', email: '', password: '', role: 'student', class_id: '', roll_number: '' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save user');
    }
  };

  const handleEdit = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      class_id: u.student?.class_id || '',
      roll_number: u.student?.roll_number || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setForm({ name: '', email: '', password: '', role: 'student', class_id: '', roll_number: '' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">Users</h1>
          <p className="text-sm md:text-base text-gray-500 mt-1">Manage students and teachers</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 self-start sm:self-auto text-sm md:text-base">
          <HiOutlinePlus /> Add User
        </button>
      </div>

      {/* Search */}
      <div className="relative w-full md:max-w-md">
        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="input-field pl-10"
        />
      </div>

      {/* Students Table */}
      <div className="table-container">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Students ({students.length})</h3>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
          {/* Desktop table */}
          <table className="w-full hidden md:table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Name</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Email</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Roll No</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Class</th>
                <th className="text-right px-6 py-3 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((u) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-600 font-semibold text-xs">{u.name?.charAt(0)?.toUpperCase()}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-700">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.student?.roll_number || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {u.student?.class ? `${u.student.class.class_name} ${u.student.class.section}` : 'Unassigned'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {currentUser?.role === 'admin' && (
                        <button onClick={() => handleEdit(u)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                          <HiOutlinePencil />
                        </button>
                      )}
                      {currentUser?.role === 'admin' && (
                        <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                          <HiOutlineTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan="5" className="text-center py-8 text-gray-400">No students found</td></tr>
              )}
            </tbody>
          </table>
          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-50">
            {students.map((u) => (
              <div key={u.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center">
                      <span className="text-emerald-600 font-semibold text-sm">{u.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                  {currentUser?.role === 'admin' && (
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(u)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                        <HiOutlinePencil />
                      </button>
                      <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <HiOutlineTrash />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex gap-4 text-xs text-gray-500 pl-12">
                  <span>Roll: {u.student?.roll_number || '-'}</span>
                  <span>{u.student?.class ? `${u.student.class.class_name} ${u.student.class.section}` : 'Unassigned'}</span>
                </div>
              </div>
            ))}
            {students.length === 0 && (
              <div className="text-center py-8 text-gray-400">No students found</div>
            )}
          </div>
          </>
        )}
      </div>

      {/* Teachers Table */}
      <div className="table-container">
        <div className="p-4 md:p-6 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Teachers ({teachers.length})</h3>
        </div>
        {/* Desktop */}
        <table className="w-full hidden md:table">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Name</th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">Email</th>
              <th className="text-right px-6 py-3 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((u) => (
              <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-purple-600 font-semibold text-xs">{u.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">{u.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {currentUser?.role === 'admin' && (
                      <button onClick={() => handleEdit(u)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                        <HiOutlinePencil />
                      </button>
                    )}
                    {currentUser?.role === 'admin' && (
                      <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <HiOutlineTrash />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr><td colSpan="3" className="text-center py-8 text-gray-400">No teachers found</td></tr>
            )}
          </tbody>
        </table>
        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-50">
          {teachers.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold text-sm">{u.name?.charAt(0)?.toUpperCase()}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
              </div>
              {currentUser?.role === 'admin' && (
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(u)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500">
                    <HiOutlinePencil />
                  </button>
                  <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                    <HiOutlineTrash />
                  </button>
                </div>
              )}
            </div>
          ))}
          {teachers.length === 0 && (
            <div className="text-center py-8 text-gray-400">No teachers found</div>
          )}
        </div>
      </div>

      
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-6 md:p-8 w-full sm:max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-6">{editingUser ? 'Edit User' : 'Add New User'}</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" required />
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" required minLength={6} />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field" disabled={!!editingUser}>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
              {form.role === 'student' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                    <input type="text" value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} className="input-field" placeholder="Auto-generated if empty" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                    <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="input-field">
                      <option value="">Unassigned</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>{c.class_name} - {c.section}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">{editingUser ? 'Update' : 'Create'}</button>
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
