import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdMenu, MdSearch, MdNotifications, MdHome } from 'react-icons/md';
import './Topbar.css';

const pageTitles = {
  '/admin/dashboard': 'Dashboard',
  '/admin/blogs': 'All Blogs',
  '/admin/blogs/add': 'Add Blog',
  '/admin/categories': 'Categories',
  '/admin/comments': 'Comments',
  '/admin/users': 'Users',
  '/admin/settings': 'Settings',
};

export default function Topbar({ onMenuToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const menuRef = useRef(null);

  const userName = localStorage.getItem("name") || "Admin";
  const userEmail = localStorage.getItem("email") || "admin@example.com";

  const initials = userName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const title = Object.entries(pageTitles).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'Dashboard';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          <MdMenu />
        </button>
        <span className="topbar-title">{title}</span>
        <div className="topbar-search">
          <MdSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="topbar-right">
        <button className="topbar-icon-btn" onClick={() => navigate('/admin/dashboard')} aria-label="Home">
          <MdHome />
        </button>

        <button className="topbar-icon-btn topbar-notif" aria-label="Notifications">
          <MdNotifications />
          <span className="notif-dot" />
        </button>

        <div
  className="topbar-avatar"
  ref={menuRef}
  onClick={() => setShowMenu(!showMenu)}
>
  <div className="avatar-circle">{initials}</div>

  <div className="avatar-info">
    <span className="avatar-name">{userName}</span>
    <span className="avatar-role">{userEmail}</span>
  </div>

  {showMenu && (
    <div className="profile-dropdown">
      <div className="profile-header">
        <div className="avatar-circle">{initials}</div>

        <div>
          <strong>{userName}</strong>
          <br />
          <small>{userEmail}</small>
        </div>
      </div>

      <hr />

      <button onClick={() => navigate("/admin/settings")}>
        ⚙️ Settings
      </button>

<button
  onClick={() => {
    localStorage.clear();

    console.log(localStorage.getItem("token"));

    navigate("/", { replace: true });
  }}
>
  🚪 Logout
</button>
    </div>
  )}
</div>
      </div>
    </header>
  );
}
