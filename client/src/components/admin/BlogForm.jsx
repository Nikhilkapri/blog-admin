import React, { useState, useEffect, useRef } from 'react';
import { MdCloudUpload, MdClose } from 'react-icons/md';
import { categoryService } from '../../services/api';
import './BlogForm.css';

const initialState = {
  title: '', description: '', content: '',
  category: '', tags: '', author: 'Nikhil',
  status: 'draft', publishDate: new Date().toISOString().slice(0, 10),
};

export default function BlogForm({ onSubmit, initialData, loading }) {
  const [form, setForm] = useState(initialState);
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const fileRef = useRef();

  // Load categories
  useEffect(() => {
    categoryService.getAll()
      .then(({ data }) => setCategories(data.data))
      .catch(() => {});
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        content: initialData.content || '',
        category: initialData.category?._id || initialData.category || '',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : initialData.tags || '',
        author: initialData.author || 'Nikhil',
        status: initialData.status || 'draft',
        publishDate: initialData.publishDate
          ? new Date(initialData.publishDate).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      });
      if (initialData.image) setImagePreview(initialData.image);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.content.trim()) errs.content = 'Content is required';
    if (!form.category) errs.category = 'Please select a category';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);

    onSubmit(fd);
  };

  return (
    <form className="blog-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {/* Left Column */}
        <div className="form-col-main">
          <div className="form-group">
            <label>Blog Title <span className="required">*</span></label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter a compelling blog title…"
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label>Short Description <span className="required">*</span></label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Brief summary of the blog (shown in listing cards)…"
              className={errors.description ? 'error' : ''}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label>Full Content <span className="required">*</span></label>
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              rows={14}
              placeholder="Write your full blog content here (supports plain text)…"
              className={`content-textarea ${errors.content ? 'error' : ''}`}
            />
            {errors.content && <span className="form-error">{errors.content}</span>}
          </div>
        </div>

        {/* Right Column */}
        <div className="form-col-side">
          {/* Image Upload */}
          <div className="form-card">
            <h4 className="form-card-title">Featured Image</h4>
            {imagePreview ? (
              <div className="image-preview-wrap">
                <img src={imagePreview} alt="Preview" className="image-preview" />
                <button type="button" className="image-remove-btn" onClick={removeImage}>
                  <MdClose />
                </button>
              </div>
            ) : (
              <div
                className="image-dropzone"
                onClick={() => fileRef.current?.click()}
              >
                <MdCloudUpload />
                <p>Click to upload image</p>
                <span>JPEG, PNG, WEBP — max 5MB</span>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleImage}
              style={{ display: 'none' }}
            />
            {imagePreview && (
              <button type="button" className="btn btn-sm btn-outline" style={{ marginTop: 8, width: '100%' }} onClick={() => fileRef.current?.click()}>
                Change Image
              </button>
            )}
          </div>

          {/* Metadata */}
          <div className="form-card">
            <h4 className="form-card-title">Publish Settings</h4>

            <div className="form-group">
              <label>Category <span className="required">*</span></label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={errors.category ? 'error' : ''}
              >
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="form-group">
              <label>Author</label>
              <input
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Author name"
              />
            </div>

            <div className="form-group">
              <label>Publish Date</label>
              <input
                type="date"
                name="publishDate"
                value={form.publishDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Tags</label>
              <input
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="react, nextjs, webdev (comma-separated)"
              />
              <span className="form-hint">Separate tags with commas</span>
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Saving…' : (initialData ? 'Update Blog' : 'Publish Blog')}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
