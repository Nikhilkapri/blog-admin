import React, { useEffect, useState } from 'react';
import { MdAdd, MdEdit, MdDelete, MdCategory } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import { categoryService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import ConfirmModal from '../../components/admin/ConfirmModal';
import './Categories.css';

const COLOR_PRESETS = [
  '#6C63FF', '#22c55e', '#f59e0b', '#ef4444',
  '#3b82f6', '#a855f7', '#ec4899', '#14b8a6',
];

const empty = { name: '', description: '', color: '#6C63FF' };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchCats = async () => {
    setLoading(true);
    try {
      const { data } = await categoryService.getAll();
      setCategories(data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCats(); }, []);

  const startEdit = (cat) => {
    setEditId(cat._id);
    setForm({ name: cat.name, description: cat.description || '', color: cat.color || '#6C63FF' });
    setErrors({});
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(empty);
    setErrors({});
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Category name is required';
    return errs;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      if (editId) {
        await categoryService.update(editId, form);
        toast.success('Category updated');
      } else {
        await categoryService.create(form);
        toast.success('Category created');
      }
      cancelEdit();
      fetchCats();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await categoryService.delete(deleteId);
      toast.success('Category deleted');
      setDeleteId(null);
      fetchCats();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Manage blog categories"
      />

      <div className="categories-layout">
        {/* Form Panel */}
        <div className="cat-form-panel">
          <h3 className="cat-form-title">{editId ? 'Edit Category' : 'Add New Category'}</h3>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Category Name <span className="required">*</span></label>
            <input
              value={form.name}
              onChange={(e) => { setForm(f => ({ ...f, name: e.target.value })); setErrors({}); }}
              placeholder="e.g. Technology"
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="Optional description…"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label>Color</label>
            <div className="color-presets">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-dot ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm(f => ({ ...f, color: c }))}
                  title={c}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm(f => ({ ...f, color: e.target.value }))}
                style={{ width: 36, height: 36, border: 'none', cursor: 'pointer', padding: 0, borderRadius: 4 }}
              />
              <span style={{ fontSize: 12, color: 'var(--text-light)', fontFamily: 'monospace' }}>{form.color}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>
              {saving ? 'Saving…' : (editId ? 'Update' : <><MdAdd /> Add Category</>)}
            </button>
            {editId && (
              <button className="btn btn-outline" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </div>

        {/* List Panel */}
        <div className="cat-list-panel">
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : categories.length === 0 ? (
            <div className="empty-state">
              <MdCategory />
              <p>No categories yet. Add your first one.</p>
            </div>
          ) : (
            <div className="cat-grid">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className={`cat-card ${editId === cat._id ? 'cat-card-active' : ''}`}
                  style={{ borderLeftColor: cat.color || '#6C63FF' }}
                >
                  <div className="cat-card-dot" style={{ background: cat.color || '#6C63FF' }} />
                  <div className="cat-card-body">
                    <span className="cat-card-name">{cat.name}</span>
                    {cat.description && (
                      <span className="cat-card-desc">{cat.description}</span>
                    )}
                    <span className="cat-card-count">{cat.blogCount || 0} blogs</span>
                  </div>
                  <div className="cat-card-actions">
                    <button className="btn-icon" title="Edit" onClick={() => startEdit(cat)}>
                      <MdEdit />
                    </button>
                    <button
                      className="btn-icon btn-icon-danger"
                      title="Delete"
                      onClick={() => setDeleteId(cat._id)}
                    >
                      <MdDelete />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {deleteId && (
        <ConfirmModal
          message="Deleting a category will fail if any blogs are using it."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
