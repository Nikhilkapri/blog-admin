import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  MdDashboard,
  MdAddBox,
  MdArticle,
  MdCategory,
  MdComment,
  MdPeople,
  MdSettings,
  MdLogout,
  MdClose,
} from 'react-icons/md';
import './Sidebar.css';

const navItems = [
  {
    to: "/admin/dashboard",
    icon: <MdDashboard />,
    label: "Dashboard",
    roles: ["admin", "editor", "viewer"],
  },
  {
    to: "/admin/blogs/add",
    icon: <MdAddBox />,
    label: "Add Blog",
    roles: ["admin", "editor"],
  },
  {
    to: "/admin/blogs",
    icon: <MdArticle />,
    label: "All Blogs",
    roles: ["admin", "editor", "viewer"],
  },
  {
    to: "/admin/categories",
    icon: <MdCategory />,
    label: "Categories",
    roles: ["admin", "editor"],
  },
  {
    to: "/admin/comments",
    icon: <MdComment />,
    label: "Comments",
    roles: ["admin", "editor", "viewer"],
  },
  {
    to: "/admin/users",
    icon: <MdPeople />,
    label: "Users",
    roles: ["admin", "editor"],
  },
  {
    to: "/admin/settings",
    icon: <MdSettings />,
    label: "Settings",
    roles: ["admin", "editor", "viewer"],
  },
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

 const handleLogout = () => {
  if (window.confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("role");

    navigate("/", { replace: true });
  }
};

  return (
    <>
      {/* Overlay for mobile */}
      {open && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? 'sidebar-visible' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <span className="brand-name">Axis</span>
          <button className="sidebar-close" onClick={onClose}>
            <MdClose />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems
  .filter((item) => item.roles.includes(role))
  .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin/dashboard'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="sidebar-footer">
          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <span className="sidebar-icon"><MdLogout /></span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
