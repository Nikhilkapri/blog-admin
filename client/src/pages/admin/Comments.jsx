import React, { useEffect, useState } from 'react';
import { MdComment, MdDelete, MdCheck, MdBlock } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import { commentService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import ConfirmModal from '../../components/admin/ConfirmModal';
import '../admin/AllBlogs.css';

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComments = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await commentService.getAll({ page, limit: 15, status: filterStatus });
      setComments(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComments(1); }, [filterStatus]);

  const handleStatus = async (id, status) => {
    try {
      await commentService.updateStatus(id, status);
      toast.success(`Comment marked as ${status}`);
      fetchComments(pagination.page);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await commentService.delete(deleteId);
      toast.success('Comment deleted');
      setDeleteId(null);
      fetchComments(pagination.page);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Comments"
        subtitle={`${pagination.total} total comments`}
        actions={
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="spam">Spam</option>
          </select>
        }
      />

      <div className="table-card">
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : comments.length === 0 ? (
          <div className="empty-state">
            <MdComment />
            <p>No comments found.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Author</th>
                    <th>Comment</th>
                    <th>Blog</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {comments.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)' }}>{c.name}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{c.email}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: 13, color: 'var(--text-mid)', maxWidth: 280, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.comment}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: 12, color: 'var(--text-light)', maxWidth: 160, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.blog?.title || '—'}
                        </span>
                      </td>
                      <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-light)', whiteSpace: 'nowrap' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="action-btns">
                          {c.status !== 'approved' && (
                            <button
                              className="btn-icon"
                              title="Approve"
                              onClick={() => handleStatus(c._id, 'approved')}
                              style={{ color: 'var(--success)' }}
                            >
                              <MdCheck />
                            </button>
                          )}
                          {c.status !== 'spam' && (
                            <button
                              className="btn-icon"
                              title="Mark as Spam"
                              onClick={() => handleStatus(c._id, 'spam')}
                              style={{ color: 'var(--warning)' }}
                            >
                              <MdBlock />
                            </button>
                          )}
                          <button
                            className="btn-icon btn-icon-danger"
                            title="Delete"
                            onClick={() => setDeleteId(c._id)}
                          >
                            <MdDelete />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-sm btn-outline" disabled={pagination.page <= 1} onClick={() => fetchComments(pagination.page - 1)}>← Prev</button>
                <span className="pagination-info">Page {pagination.page} of {pagination.pages}</span>
                <button className="btn btn-sm btn-outline" disabled={pagination.page >= pagination.pages} onClick={() => fetchComments(pagination.page + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>

      {deleteId && (
        <ConfirmModal
          message="This comment will be permanently deleted."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
