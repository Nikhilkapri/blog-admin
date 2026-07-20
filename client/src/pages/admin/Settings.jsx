import React, { useEffect, useState } from 'react';
import { getProfile, updateProfile } from "../../api/auth";
import { toast } from 'react-hot-toast';
import { MdSave, MdPerson, MdBusiness, MdPalette, MdNotifications } from 'react-icons/md';
import PageHeader from '../../components/admin/PageHeader';
import './Settings.css';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  useEffect(() => {
  const loadProfile = async () => {
    try {
      const { data } = await getProfile();

      setProfile({
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        bio: data.user.bio || "",
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile");
    }
  };

  loadProfile();
}, []);

  const [general, setGeneral] = useState({
    siteName: 'Axis Blog',
    siteDescription: 'A powerful blog management platform.',
    siteUrl: 'https://yourdomain.com',
    postsPerPage: 10,
    allowComments: true,
    moderateComments: true,
  });

  const [profile, setProfile] = useState({
    name: 'Nikhil',
    email: 'nikhil@example.com',
    role: 'Admin',
    bio: 'Blog administrator and content manager.',
  });

  const [appearance, setAppearance] = useState({
    primaryColor: '#6C63FF',
    accentColor: '#a855f7',
    darkMode: false,
    compactSidebar: false,
  });

  const [notifications, setNotifications] = useState({
    newComment: true,
    commentApproval: false,
    newUser: true,
    weeklyDigest: false,
  });

  const handleSave = async (section) => {
  if (section !== "Profile") {
    toast.success(`${section} settings saved successfully!`);
    return;
  }

  try {
    const { data } = await updateProfile(profile);

    localStorage.setItem("name", data.user.name);
    localStorage.setItem("email", data.user.email);

    setProfile(data.user);

    toast.success(data.message);
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to update profile"
    );
  }
};

  const tabs = [
    { id: 'general', label: 'General', icon: <MdBusiness /> },
    { id: 'profile', label: 'Profile', icon: <MdPerson /> },
    { id: 'appearance', label: 'Appearance', icon: <MdPalette /> },
    { id: 'notifications', label: 'Notifications', icon: <MdNotifications /> },
  ];

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your blog admin preferences" />

      <div className="settings-layout">
        {/* Tabs */}
        <div className="settings-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`settings-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <span className="tab-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Panels */}
        <div className="settings-panel">

          {/* General */}
          {activeTab === 'general' && (
            <div>
              <h3 className="settings-section-title">General Settings</h3>
              <div className="settings-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Site Name</label>
                    <input value={general.siteName} onChange={(e) => setGeneral(g => ({ ...g, siteName: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Site URL</label>
                    <input value={general.siteUrl} onChange={(e) => setGeneral(g => ({ ...g, siteUrl: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Site Description</label>
                  <textarea rows={3} value={general.siteDescription} onChange={(e) => setGeneral(g => ({ ...g, siteDescription: e.target.value }))} />
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Posts Per Page</label>
                    <input type="number" min={5} max={50} value={general.postsPerPage} onChange={(e) => setGeneral(g => ({ ...g, postsPerPage: +e.target.value }))} />
                  </div>
                </div>
                <div className="settings-toggles">
                  <div className="toggle-row">
                    <div>
                      <span className="toggle-label">Allow Comments</span>
                      <span className="toggle-desc">Let readers comment on blog posts</span>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={general.allowComments} onChange={(e) => setGeneral(g => ({ ...g, allowComments: e.target.checked }))} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                  <div className="toggle-row">
                    <div>
                      <span className="toggle-label">Moderate Comments</span>
                      <span className="toggle-desc">Approve comments before they appear</span>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={general.moderateComments} onChange={(e) => setGeneral(g => ({ ...g, moderateComments: e.target.checked }))} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                </div>
              </div>
              <button className="btn btn-primary" onClick={() => handleSave('General')}>
                <MdSave /> Save Changes
              </button>
            </div>
          )}

          {/* Profile */}
          {activeTab === 'profile' && (
            <div>
              <h3 className="settings-section-title">Profile Settings</h3>
              <div className="settings-form">
                <div className="profile-avatar-row">
                  <div className="profile-avatar-big">NK</div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 15 }}>{profile.name}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-light)' }}>{profile.role}</p>
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input value={profile.name} onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={profile.email} onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea rows={4} value={profile.bio} onChange={(e) => setProfile(p => ({ ...p, bio: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" placeholder="Leave blank to keep current password" />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" placeholder="Confirm new password" />
                </div>
              </div>
              <button className="btn btn-primary" onClick={() => handleSave('Profile')}>
                <MdSave /> Save Profile
              </button>
            </div>
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <div>
              <h3 className="settings-section-title">Appearance</h3>
              <div className="settings-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Primary Color</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <input
                        type="color"
                        value={appearance.primaryColor}
                        onChange={(e) => setAppearance(a => ({ ...a, primaryColor: e.target.value }))}
                        style={{ width: 44, height: 44, border: 'none', borderRadius: 8, cursor: 'pointer' }}
                      />
                      <input value={appearance.primaryColor} onChange={(e) => setAppearance(a => ({ ...a, primaryColor: e.target.value }))} style={{ fontFamily: 'monospace', maxWidth: 120 }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Accent Color</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <input
                        type="color"
                        value={appearance.accentColor}
                        onChange={(e) => setAppearance(a => ({ ...a, accentColor: e.target.value }))}
                        style={{ width: 44, height: 44, border: 'none', borderRadius: 8, cursor: 'pointer' }}
                      />
                      <input value={appearance.accentColor} onChange={(e) => setAppearance(a => ({ ...a, accentColor: e.target.value }))} style={{ fontFamily: 'monospace', maxWidth: 120 }} />
                    </div>
                  </div>
                </div>
                <div className="settings-toggles">
                  <div className="toggle-row">
                    <div>
                      <span className="toggle-label">Dark Mode</span>
                      <span className="toggle-desc">Switch to dark theme (coming soon)</span>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={appearance.darkMode} onChange={(e) => setAppearance(a => ({ ...a, darkMode: e.target.checked }))} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                  <div className="toggle-row">
                    <div>
                      <span className="toggle-label">Compact Sidebar</span>
                      <span className="toggle-desc">Show icons only in the sidebar</span>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={appearance.compactSidebar} onChange={(e) => setAppearance(a => ({ ...a, compactSidebar: e.target.checked }))} />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                </div>
              </div>
              <button className="btn btn-primary" onClick={() => handleSave('Appearance')}>
                <MdSave /> Save Appearance
              </button>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div>
              <h3 className="settings-section-title">Notification Preferences</h3>
              <div className="settings-form">
                <div className="settings-toggles">
                  {[
                    { key: 'newComment', label: 'New Comment', desc: 'Get notified when someone comments' },
                    { key: 'commentApproval', label: 'Comment Approval Required', desc: 'Alert when a comment needs review' },
                    { key: 'newUser', label: 'New User Registered', desc: 'Notify when a new user joins' },
                    { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Summary of blog stats every week' },
                  ].map(({ key, label, desc }) => (
                    <div className="toggle-row" key={key}>
                      <div>
                        <span className="toggle-label">{label}</span>
                        <span className="toggle-desc">{desc}</span>
                      </div>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={notifications[key]}
                          onChange={(e) => setNotifications(n => ({ ...n, [key]: e.target.checked }))}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary" onClick={() => handleSave('Notification')}>
                <MdSave /> Save Preferences
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
