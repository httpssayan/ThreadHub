import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home, Search, Bell, Bookmark, PenSquare,
  Settings, LogOut, Moon, Sun, User
} from 'lucide-react';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import Avatar from '@/components/ui/Avatar';

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/notifications', icon: Bell, label: 'Notifications', auth: true },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks', auth: true },
  { to: '/settings', icon: Settings, label: 'Settings', auth: true },
];

export default function Sidebar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group ${
      isActive
        ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
        : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
    }`;

  return (
    <div className="flex flex-col h-full px-4 py-6 gap-2">
      {/* Logo */}
      <NavLink to="/" className="flex items-center gap-2 px-4 mb-6">
        <div className="w-8 h-8 bg-ink-900 dark:bg-white rounded-lg flex items-center justify-center">
          <span className="text-white dark:text-ink-900 font-display font-bold text-sm">T</span>
        </div>
        <span className="font-display font-bold text-xl text-ink-900 dark:text-white tracking-tight">
          ThreadHub
        </span>
      </NavLink>

      {/* Nav items */}
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.filter(item => !item.auth || isAuthenticated).map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={navClass} end={to === '/'}>
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}

        {isAuthenticated && user && (
          <NavLink to={`/${user.username}`} className={navClass}>
            <User size={20} strokeWidth={1.8} />
            <span>Profile</span>
          </NavLink>
        )}
      </nav>

      {/* Create thread button */}
      {isAuthenticated && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/create')}
          className="mt-2 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors text-sm shadow-sm"
        >
          <PenSquare size={16} />
          New Thread
        </motion.button>
      )}

      <div className="flex-1" />

      {/* Bottom controls */}
      <div className="flex flex-col gap-2 mt-4">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>

        {/* User info / login */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
            <Avatar src={user.avatar} name={user.displayName} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink-900 dark:text-white truncate">{user.displayName}</p>
              <p className="text-xs text-ink-500 truncate">@{user.username}</p>
            </div>
            <button
              onClick={logout}
              className="text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 px-1">
            <NavLink to="/login" className="text-center py-2.5 px-4 rounded-xl border border-ink-300 dark:border-ink-700 text-sm font-medium text-ink-700 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
              Sign in
            </NavLink>
            <NavLink to="/signup" className="text-center py-2.5 px-4 rounded-xl bg-ink-900 dark:bg-white text-white dark:text-ink-900 text-sm font-semibold hover:bg-ink-700 dark:hover:bg-ink-100 transition-colors">
              Get started
            </NavLink>
          </div>
        )}
      </div>
    </div>
  );
}
