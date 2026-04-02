import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bookmark, Save, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { bookmarkAPI, userAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import ThreadCard from '@/components/thread/ThreadCard';

// ===== BOOKMARKS PAGE =====
export function BookmarksPage() {
  const { data, fetchNextPage, hasNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['bookmarks'],
    queryFn: ({ pageParam = 1 }) => bookmarkAPI.getAll({ page: pageParam }).then(r => r.data),
    getNextPageParam: (last) => last.pagination.hasMore ? last.pagination.page + 1 : undefined,
  });

  const threads = data?.pages.flatMap(p => p.threads) ?? [];

  return (
    <div>
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800 px-4 py-4">
        <h1 className="font-display font-bold text-xl text-ink-900 dark:text-white flex items-center gap-2">
          <Bookmark size={20} className="text-amber-500" />
          Bookmarks
        </h1>
      </div>
      {isLoading ? (
        <div className="p-4 text-center text-ink-400 text-sm">Loading...</div>
      ) : threads.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center py-24 text-center px-8">
          <div className="text-5xl mb-4">🔖</div>
          <h3 className="font-display font-bold text-xl text-ink-900 dark:text-white mb-2">No bookmarks yet</h3>
          <p className="text-ink-500 text-sm">Save threads to read them later</p>
        </motion.div>
      ) : (
        <div>
          {threads.map(thread => <ThreadCard key={thread._id} thread={thread} />)}
          {hasNextPage && (
            <button onClick={() => fetchNextPage()}
              className="w-full py-4 text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors">
              Load more
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ===== SETTINGS PAGE =====
export function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    website: user?.website || '',
    location: user?.location || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm transition";

  return (
    <div>
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800 px-4 py-4">
        <h1 className="font-display font-bold text-xl text-ink-900 dark:text-white">Settings</h1>
      </div>
      <div className="p-4 md:p-6 space-y-8 max-w-lg">
        <section>
          <h2 className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white mb-4 text-sm uppercase tracking-wider">
            <User size={16} className="text-amber-500" />
            Profile
          </h2>
          <div className="space-y-4">
            {[
              { key: 'displayName', label: 'Display name', placeholder: 'Your name' },
              { key: 'bio', label: 'Bio', placeholder: 'A short bio...', textarea: true },
              { key: 'website', label: 'Website', placeholder: 'https://yoursite.com' },
              { key: 'location', label: 'Location', placeholder: 'City, Country' },
            ].map(({ key, label, placeholder, textarea }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-ink-700 dark:text-ink-300 mb-1.5">{label}</label>
                {textarea ? (
                  <textarea value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} rows={3} maxLength={200} className={inputClass + ' resize-none'} />
                ) : (
                  <input type="text" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} className={inputClass} />
                )}
              </div>
            ))}
          </div>
        </section>
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-60 text-sm">
          <Save size={16} />
          {saving ? 'Saving...' : 'Save changes'}
        </motion.button>
      </div>
    </div>
  );
}

// ===== NOT FOUND PAGE =====
export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 font-body bg-ink-50 dark:bg-ink-950">
      <h1 className="font-display font-bold text-8xl text-ink-200 dark:text-ink-800 mb-4">404</h1>
      <h2 className="font-display font-bold text-2xl text-ink-900 dark:text-white mb-3">Page not found</h2>
      <p className="text-ink-500 mb-8">This thread has gone into the void.</p>
      <Link to="/" className="bg-ink-900 dark:bg-white text-white dark:text-ink-900 font-semibold px-6 py-3 rounded-xl hover:bg-ink-700 transition-colors text-sm">
        Go home
      </Link>
    </div>
  );
}

export default BookmarksPage;