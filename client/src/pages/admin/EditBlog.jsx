import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { blogService } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import BlogForm from '../../components/admin/BlogForm';

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await blogService.getById(id);
        setBlog(data.data);
      } catch (err) {
        toast.error('Could not load blog: ' + err.message);
        navigate('/admin/blogs');
      } finally {
        setFetchLoading(false);
      }
    })();
  }, [id, navigate]);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await blogService.update(id, formData);
      toast.success('Blog updated successfully!');
      navigate('/admin/blogs');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div className="spinner-wrap"><div className="spinner" /></div>;
  }

  return (
    <div>
      <PageHeader
        title="Edit Blog"
        subtitle={blog?.title}
        actions={
          <button className="btn btn-outline" onClick={() => navigate('/admin/blogs')}>
            ← Back to Blogs
          </button>
        }
      />
      {blog && <BlogForm onSubmit={handleSubmit} initialData={blog} loading={loading} />}
    </div>
  );
}
