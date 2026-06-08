import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Network,
  GraduationCap,
  ClipboardCheck,
  FolderKanban,
  BarChart3,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
  Menu,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/graph', icon: Network, label: 'Knowledge Graph' },
  { path: '/learn', icon: GraduationCap, label: 'Learning Path' },
  { path: '/assess', icon: ClipboardCheck, label: 'Assessments' },
  { path: '/projects', icon: FolderKanban, label: 'Projects' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const { student } = useApp();

  const level = student?.level || 1;
  const xp = student?.xp || 0;
  const xpToNext = student?.xpToNext || 100;
  const xpPercent = Math.min((xp / xpToNext) * 100, 100);
  const initials = (student?.name || 'SE').slice(0, 2).toUpperCase();

  return (
    <>
      <button className="mobile-menu-btn" onClick={onMobileClose}>
        <Menu size={20} />
      </button>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <button className="sidebar-toggle" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <div className="sidebar-brand">
          <div className="brand-icon">
            <Zap size={20} color="white" />
          </div>
          <div className="brand-text">
            <h1>SelfEngineer</h1>
            <span>Academy</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onMobileClose}
            >
              <span className="nav-link-icon">
                <Icon size={20} />
              </span>
              <span className="nav-link-text">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-xp">
            <div className="xp-avatar">{initials}</div>
            <div className="xp-info">
              <div className="xp-level">Level {level}</div>
              <div className="xp-bar-container">
                <div className="xp-bar">
                  <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }} />
                </div>
                <span className="xp-text">{xp}/{xpToNext} XP</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
