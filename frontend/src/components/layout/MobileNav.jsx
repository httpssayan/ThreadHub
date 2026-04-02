import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Search, Bell, Bookmark, PenSquare } from 'lucide-react';
import useAuthStore from '@/store/authStore';

export default function MobileNav() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const cls = ({ isActive }) =>
    `flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-colors ${
      isActive ? 'text-ink-900 dark:text-white' : 'text-ink-400 dark:text-ink-600'
    }`;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-ink-900 border-t border-ink-200 dark:border-ink-800 flex items-center justify-around px-2 py-1 z-40 safe-area-bottom">
      <NavLink to="/" className={cls} end>
        <Home size={22} strokeWidth={1.8} />
        <span className="text-xs">Home</span>
      </NavLink>
      <NavLink to="/search" className={cls}>
        <Search size={22} strokeWidth={1.8} />
        <span className="text-xs">Search</span>
      </NavLink>

      {isAuthenticated && (
        <button
          onClick={() => navigate('/create')}
          className="flex flex-col items-center gap-1 py-2 px-4"
        >
          <div className="bg-amber-500 rounded-xl p-2">
            <PenSquare size={18} className="text-white" />
          </div>
        </button>
      )}

      {isAuthenticated && (
        <NavLink to="/notifications" className={cls}>
          <Bell size={22} strokeWidth={1.8} />
          <span className="text-xs">Alerts</span>
        </NavLink>
      )}
      <NavLink to="/bookmarks" className={cls}>
        <Bookmark size={22} strokeWidth={1.8} />
        <span className="text-xs">Saved</span>
      </NavLink>
    </nav>
  );
}
