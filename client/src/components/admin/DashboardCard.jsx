import React from 'react';
import './DashboardCard.css';

export default function DashboardCard({ icon, label, value, color = 'purple', trend }) {
  return (
    <div className={`dash-card dash-card-${color}`}>
      <div className="dash-card-icon">{icon}</div>
      <div className="dash-card-body">
        <span className="dash-card-value">{value?.toLocaleString() ?? '—'}</span>
        <span className="dash-card-label">{label}</span>
        {trend !== undefined && (
          <span className="dash-card-trend">
            {trend >= 0 ? `↑ ${trend}` : `↓ ${Math.abs(trend)}`} this week
          </span>
        )}
      </div>
    </div>
  );
}
