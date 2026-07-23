import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  MdArrowBack,
  MdPerson,
  MdCalendarToday,
  MdVisibility,
} from "react-icons/md";
import { blogService } from "../../services/api";
import "./BlogDetails.css";

export default function BlogDetails() {
  const BACKEND_URL = import.meta.env.VITE_API_URL.replace("/api", "");
  const { id } = useParams();
  const navigate = useNavigate();

  const fetched = useRef(false);

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    const fetchBlog = async () => {
      try {
        const { data } = await blogService.getById(id);
        setBlog(data.data);
      } catch (err) {
        toast.error(err.message || "Failed to load blog");
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="blog-details-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="blog-details-empty">
        <h2>Blog not found</h2>
      </div>
    );
  }

  return (
    <div className="blog-details-page">
      <button
        className="btn btn-outline"
        onClick={() => navigate(-1)}
      >
        <MdArrowBack />
        Back
      </button>

      {blog.image && (
        <div className="blog-banner">
          <img
            src={`${BACKEND_URL}${blog.image}`}
            alt={blog.title}
            onError={(e) => {
              e.target.src = "/placeholder.jpg";
            }}
          />
        </div>
      )}

      <div className="blog-content-card">

        <span
          className="cat-chip"
          style={{
            background: blog.category?.color + "22",
            color: blog.category?.color,
          }}
        >
          {blog.category?.name}
        </span>

        <h1>{blog.title}</h1>

        <div className="blog-meta">

          <span>
            <MdPerson />
            {blog.author}
          </span>

          <span>
            <MdCalendarToday />
            {new Date(blog.createdAt).toLocaleDateString()}
          </span>

          <span>
            <MdVisibility />
            {blog.views}
          </span>

        </div>

        <p className="blog-description">
          {blog.description}
        </p>

        <div
          className="blog-body"
          dangerouslySetInnerHTML={{
            __html: blog.content,
          }}
        />
      </div>
    </div>
  );
}