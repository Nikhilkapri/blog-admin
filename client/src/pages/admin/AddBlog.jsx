import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { blogService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import BlogForm from '../../components/admin/BlogForm';

export default function AddBlog() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await blogService.create(formData);
      toast.success('Blog created successfully! 🎉');
      navigate('/admin/blogs');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Add New Blog"
        subtitle="Create and publish a new blog post"
        actions={
          <button className="btn btn-outline" onClick={() => navigate('/admin/blogs')}>
            ← Back to Blogs
          </button>
        }
      />
      <BlogForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
