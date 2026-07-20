import React, { useEffect, useState } from 'react';
import { MdPersonAdd, MdEdit, MdDelete, MdPeople, MdClose } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import { userService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import ConfirmModal from '../../components/admin/ConfirmModal';
import '../admin/AllBlogs.css';

const emptyUser = { name: '', email: '', role: 'viewer' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const role = localStorage.getItem("role");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await userService.getAll();
      setUsers(data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openAdd = () => { setForm(emptyUser); setEditId(null); setErrors({}); setShowForm(true); };
  const openEdit = (u) => { setForm({ name: u.name, email: u.email, role: u.role }); setEditId(u._id); setErrors({}); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditId(null); setErrors({}); };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name required';
    if (!form.email.trim()) errs.email = 'Email required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      if (editId) {
        await userService.update(editId, form);
        toast.success('User updated');
      } else {
        await userService.create(form);
        toast.success('User added');
      }
      closeForm();
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.delete(deleteId);
      toast.success('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const roleColors = { admin: 'purple', editor: 'blue', viewer: 'yellow' };

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle={`${users.length} users registered`}
        actions={
          role === "admin" && (
            <button className="btn btn-primary" onClick={openAdd}>
              <MdPersonAdd /> Add User
            </button>
          )
        }
      />

      <div className="table-card">
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : users.length === 0 ? (
          <div className="empty-state"><MdPeople /><p>No users yet.</p></div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  {role === "admin" && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-mid)' }}>{u.email}</td>
                    <td>
                      <span className={`badge badge-${roleColors[u.role] || 'draft'}`} style={{
                        background: u.role === 'admin' ? 'var(--primary-light)' : undefined,
                        color: u.role === 'admin' ? 'var(--primary)' : undefined,
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-approved' : 'badge-spam'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-light)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      {role === "admin" && (
                    <td>
                        <div className="action-btns">
                          <button
                            className="btn-icon"
                            title="Edit"
                            onClick={() => openEdit(u)}
                          >
                            <MdEdit />
                          </button>

                          <button
                            className="btn-icon btn-icon-danger"
                            title="Delete"
                            onClick={() => setDeleteId(u._id)}
                          >
                            <MdDelete />
                          </button>
                        </div>
                    </td>
                      )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inline Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>{editId ? 'Edit User' : 'Add User'}</h3>
              <button onClick={closeForm} style={{ background: 'none', fontSize: 22, color: 'var(--text-light)', cursor: 'pointer' }}><MdClose /></button>
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Name <span className="required">*</span></label>
              <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" className={errors.name ? 'error' : ''} />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Email <span className="required">*</span></label>
              <input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} placeholder="user@example.com" disabled={!!editId} className={errors.email ? 'error' : ''} />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
            <div className="form-group" style={{ marginBottom: 24 }}>
              <label>Role</label>
              <select value={form.role} onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={closeForm} style={{ flex: 1 }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
                {saving ? 'Saving…' : (editId ? 'Update' : 'Add User')}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <ConfirmModal
          message="This user will be permanently removed."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
