import { NavLink, useLocation } from 'react-router-dom';

const nav = [
  { to: '/',           label: 'Overview',    icon: '🏠', exact: true },
  { to: '/products',   label: 'Products',    icon: '📦' },
  { to: '/watchlist',  label: 'Watchlist',   icon: '🔔' },
  { to: '/alerts',     label: 'Alerts',      icon: '⚡' },
  { to: '/compare',    label: 'Compare',     icon: '⚖️' },
  { to: '/deals',      label: 'Deals',       icon: '🔥' },
  { to: '/flights',    label: 'Flights',     icon: '✈️' },
  { to: '/hotels',     label: 'Hotels',      icon: '🏨' },
  { to: '/grocery',    label: 'Grocery',     icon: '🛒' },
  { to: '/food',       label: 'Food',        icon: '🍕' },
  { to: '/gift-cards', label: 'Gift Cards',  icon: '🎁' },
];

export default function Sidebar({ unreadAlerts = 0 }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon-lg">S</div>
        <div>
          <div className="brand-title">SmartCart</div>
          <div className="brand-subtitle">AI Shopping Intelligence</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">Navigation</div>
        {nav.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span>{icon}</span>
            <span>{label}</span>
            {label === 'Alerts' && unreadAlerts > 0 && (
              <span className="nav-badge">{unreadAlerts}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div>SmartCart AI v1.0.0</div>
        <div style={{ marginTop: 4 }}>Privacy-First · Open Source</div>
      </div>
    </aside>
  );
}
