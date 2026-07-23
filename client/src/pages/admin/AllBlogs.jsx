import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd, MdEdit, MdDelete, MdVisibility, MdSearch, MdFilterList } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import { blogService, categoryService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import ConfirmModal from '../../components/admin/ConfirmModal';
import './AllBlogs.css';

const LIMIT = 10;

export default function AllBlogs() {
  const BACKEND_URL = import.meta.env.VITE_API_URL.replace("/api", "");
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const role = localStorage.getItem("role");
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const fetchBlogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT, search, category: filterCat, status: filterStatus };
      const { data } = await blogService.getAll(params);
      setBlogs(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterCat, filterStatus]);

  useEffect(() => { fetchBlogs(1); }, [fetchBlogs]);

  useEffect(() => {
    categoryService.getAll().then(({ data }) => setCategories(data.data)).catch(() => { });
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await blogService.delete(deleteId);
      toast.success('Blog deleted');
      setDeleteId(null);
      fetchBlogs(pagination.page);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="All Blogs"
        subtitle={`${pagination.total} total blogs`}
        actions={
          (role === "admin" || role === "editor") && (
            <button
              className="btn btn-primary"
              onClick={() => navigate("/admin/blogs/add")}
            >
              <MdAdd /> Add Blog
            </button>
          )
        }
      />

      {/* Filters */}
      <div className="blogs-filters">
        <div className="filter-search">
          <MdSearch className="filter-search-icon" />
          <input
            type="text"
            placeholder="Search blogs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-selects">
          <MdFilterList style={{ color: 'var(--text-light)', fontSize: 20 }} />
          <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : blogs.length === 0 ? (
          <div className="empty-state">
            <MdSearch />
            <p>No blogs found. Try different filters or add a new blog.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Views</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog._id}>
                      <td>
                        <div className="blog-thumb">
                      
                          {blog.image ? (

                          <img
                            src={`${BACKEND_URL}${blog.image}`}
                            alt={blog.title}
                          />
                          ) : (
                          <div className="blog-thumb-placeholder">📝</div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="blog-title-cell">
                          <span className="blog-title-text" title={blog.title}>{blog.title}</span>
                          <span className="blog-desc">{blog.description?.slice(0, 60)}…</span>
                        </div>
                      </td>
                      <td>
                        {blog.category ? (
                          <span
                            className="cat-chip"
                            style={{
                              background: blog.category.color + '22',
                              color: blog.category.color,
                            }}
                          >
                            {blog.category.name}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-mid)' }}>{blog.author}</td>
                      <td><span className={`badge badge-${blog.status}`}>{blog.status}</span></td>
                      <td className="text-sm" style={{ color: 'var(--text-light)' }}>
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-mid)' }}>{blog.views?.toLocaleString()}</td>
                      <td>
                        <div className="action-btns">

                          {/* View - Everyone */}
                          <button
                            className="btn-icon"
                            title="View"
                            onClick={() => navigate(`/admin/blogs/view/${blog._id}`)}
                          >
                            <MdVisibility />
                          </button>

                          {/* Edit - Admin & Editor */}
                          {(role === "admin" || role === "editor") && (
                            <button
                              className="btn-icon"
                              title="Edit"
                              onClick={() => navigate(`/admin/blogs/edit/${blog._id}`)}
                            >
                              <MdEdit />
                            </button>
                          )}

                          {/* Delete - Admin */}
                          {role === "admin" && (
                            <button
                              className="btn-icon btn-icon-danger"
                              title="Delete"
                              onClick={() => setDeleteId(blog._id)}
                            >
                              <MdDelete />
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-sm btn-outline"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchBlogs(pagination.page - 1)}
                >
                  ← Prev
                </button>
                <span className="pagination-info">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button
                  className="btn btn-sm btn-outline"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => fetchBlogs(pagination.page + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {deleteId && (
        <ConfirmModal
          message="This will permanently delete the blog post and all its comments."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
