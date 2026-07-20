import Signup from "./pages/Signup";
import Login from "./pages/Login";
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AllBlogs from './pages/admin/AllBlogs';
import AddBlog from './pages/admin/AddBlog';
import EditBlog from './pages/admin/EditBlog';
import Categories from './pages/admin/Categories';
import Comments from './pages/admin/Comments';
import Users from './pages/admin/Users';
import Settings from './pages/admin/Settings';
import ProtectedRoute from "./ProtectedRoute";
import BlogDetails from "./pages/admin/BlogDetails";



export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="blogs/view/:id" element={<BlogDetails />} />
          <Route path="blogs" element={<AllBlogs />} />
          <Route
            path="blogs/add"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <AddBlog />
              </ProtectedRoute>
            }
          />
          <Route
            path="blogs/edit/:id"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <EditBlog />
              </ProtectedRoute>
            }
          />
          <Route
            path="categories"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <Categories />
              </ProtectedRoute>
            }
          />
          <Route path="comments" element={<Comments />} />
          <Route
            path="users"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <Users />
              </ProtectedRoute>
            }
          />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </>
  );
}
