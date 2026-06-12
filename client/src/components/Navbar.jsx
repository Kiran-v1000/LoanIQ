import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/calculator', label: 'Calculator' },
  { to: '/compare', label: 'Compare' },
  { to: '/history', label: 'History' },
  { to: '/advisor', label: 'AI Advisor' }
];

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-xl text-brand-600">LoanIQ</Link>
        <div className="flex items-center gap-6">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Hi, {user.name}</span>
              <button onClick={logout} className="text-sm text-slate-600 hover:text-red-600">Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary text-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
