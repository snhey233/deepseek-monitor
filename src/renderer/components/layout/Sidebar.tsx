import { NavLink } from 'react-router-dom';
import { Clock3, Gauge, Settings } from 'lucide-react';

const navItems = [
  { to: '/', icon: Gauge, label: '概览' },
  { to: '/history', icon: Clock3, label: '记录' },
  { to: '/settings', icon: Settings, label: '设置' },
];

export default function Sidebar() {
  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `bottom-nav-link${isActive ? ' active' : ''}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
