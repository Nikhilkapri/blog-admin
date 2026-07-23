import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdArticle, MdPublic, MdDrafts, MdCategory,
  MdVisibility, MdComment, MdEdit, MdAdd
} from 'react-icons/md';
import { blogService } from '../../services/api';
import DashboardCard from '../../components/admin/DashboardCard';
import './Dashboard.css';

export default function Dashboard() {
  const BACKEND_URL = import.meta.env.VITE_API_URL.replace("/api", "");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const userName = localStorage.getItem("name") || "Admin";
  const role = localStorage.getItem("role");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await blogService.getStats();
        setStats(data.data);
      } catch {
        // stats unavailable
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const cards = [
    { icon: <MdArticle />, label: 'Total Blogs', value: stats?.totalBlogs, color: 'purple' },
    { icon: <MdPublic />, label: 'Published', value: stats?.publishedBlogs, color: 'green' },
    { icon: <MdDrafts />, label: 'Drafts', value: stats?.draftBlogs, color: 'yellow' },
    { icon: <MdCategory />, label: 'Categories', value: stats?.totalCategories, color: 'blue' },
    { icon: <MdVisibility />, label: 'Total Views', value: stats?.totalViews, color: 'orange' },
    { icon: <MdComment />, label: 'Comments', value: stats?.totalComments, color: 'pink' },
  ];

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-text">
          <h2>Welcome Back, {userName} 👋</h2>
          <p>Manage your blogs, categories, and comments from this powerful dashboard.</p>
        </div>
        {(role === "admin" || role === "editor") && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/admin/blogs/add")}
          >
            <MdAdd /> New Blog
          </button>
        )}
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="stats-grid">
          {cards.map((c) => (
            <DashboardCard key={c.label} {...c} />
          ))}
        </div>
      )}

      {/* Bottom panels */}
      <div className="dashboard-panels">
        {/* Recent Blogs */}
        <div className="panel">
          <div className="panel-header">
            <h3>Recent Blogs</h3>
            <button className="btn btn-sm btn-outline" onClick={() => navigate('/admin/blogs')}>
              View All
            </button>
          </div>
          <div className="panel-body">
            {!stats?.recentBlogs?.length ? (
              <p className="panel-empty">No blogs yet.</p>
            ) : (
              stats.recentBlogs.map((blog) => (
                <div key={blog._id} className="recent-blog-row">
                  <div className="recent-blog-thumb">
                    {blog.image ? (

                    <img
                      src={`${BACKEND_URL}${blog.image}`}
                      alt={blog.title}
                      onError={(e) => {
                        e.target.src = "/placeholder.jpg";
                      }}
                    />
                    ) : (
                    <div className="thumb-placeholder"><MdArticle /></div>
                    )}
                  </div>
                  <div className="recent-blog-info">
                    <span className="recent-blog-title">{blog.title}</span>
                    <span className="recent-blog-meta">
                      {blog.category?.name} · {new Date(blog.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`badge badge-${blog.status}`}>{blog.status}</span>
                  {(role === "admin" || role === "editor") && (
                    <button
                      className="btn-icon"
                      onClick={() => navigate(`/admin/blogs/edit/${blog._id}`)}
                      title="Edit"
                    >
                      <MdEdit />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Comments */}
        <div className="panel">
          <div className="panel-header">
            <h3>Latest Comments</h3>
            <button className="btn btn-sm btn-outline" onClick={() => navigate('/admin/comments')}>
              View All
            </button>
          </div>
          <div className="panel-body">
            {!stats?.recentComments?.length ? (
              <p className="panel-empty">No comments yet.</p>
            ) : (
              stats.recentComments.map((c) => (
                <div key={c._id} className="recent-comment-row">
                  <div className="comment-avatar">{c.name?.[0]?.toUpperCase()}</div>
                  <div className="recent-comment-info">
                    <span className="comment-author">{c.name}</span>
                    <span className="comment-blog">on: {c.blog?.title}</span>
                    <p className="comment-text">{c.comment?.slice(0, 80)}…</p>
                  </div>
                  <span className={`badge badge-${c.status}`}>{c.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
