import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Users, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { searchAPI } from '@/api';
import { useDebounce } from '@/hooks';
import Avatar from '@/components/ui/Avatar';
import ThreadCard from '@/components/thread/ThreadCard';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const debouncedQuery = useDebounce(query, 350);

  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery, type],
    queryFn: () => searchAPI.search({ q: debouncedQuery, type }).then(r => r.data),
    enabled: debouncedQuery.length >= 2,
  });

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'threads', label: 'Threads', icon: FileText },
    { id: 'users', label: 'People', icon: Users },
  ];

  return (
    <div>
      {/* Search header */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800 p-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search threads and people..."
            autoFocus
            className="w-full pl-11 pr-10 py-3 bg-ink-100 dark:bg-ink-900 rounded-2xl text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm transition-all"
          />
          {query && (
            <button onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 transition-colors">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Type tabs */}
        {debouncedQuery.length >= 2 && (
          <div className="flex gap-1 mt-3">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setType(id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  type === id
                    ? 'bg-ink-900 dark:bg-white text-white dark:text-ink-900'
                    : 'text-ink-500 hover:text-ink-700 dark:hover:text-ink-300 hover:bg-ink-100 dark:hover:bg-ink-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {/* Empty state */}
          {debouncedQuery.length < 2 && !query && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center py-20 text-center">
              <div className="w-16 h-16 bg-ink-100 dark:bg-ink-800 rounded-2xl flex items-center justify-center mb-4">
                <Search size={28} className="text-ink-400" />
              </div>
              <h3 className="font-display font-bold text-xl text-ink-900 dark:text-white mb-2">Search ThreadHub</h3>
              <p className="text-ink-500 text-sm">Find threads, topics, and people</p>
            </motion.div>
          )}

          {/* Loading */}
          {isLoading && debouncedQuery.length >= 2 && (
            <motion.div key="loading" className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse flex gap-3 p-4 rounded-xl bg-ink-50 dark:bg-ink-900">
                  <div className="w-10 h-10 bg-ink-200 dark:bg-ink-800 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-ink-200 dark:bg-ink-800 rounded w-1/2" />
                    <div className="h-2 bg-ink-100 dark:bg-ink-800 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {/* Results */}
          {data && !isLoading && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Users */}
              {(type === 'all' || type === 'users') && data.users?.length > 0 && (
                <div>
                  <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-3 flex items-center gap-2">
                    <Users size={16} className="text-amber-500" />
                    People
                  </h2>
                  <div className="space-y-2">
                    {data.users.map(u => (
                      <Link key={u._id} to={`/${u.username}`}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 dark:hover:bg-ink-900 transition-colors">
                        <Avatar src={u.avatar} name={u.displayName} size="md" />
                        <div>
                          <p className="font-semibold text-ink-900 dark:text-white text-sm">{u.displayName}</p>
                          <p className="text-ink-500 text-xs">@{u.username} · {u.followerCount} followers</p>
                          {u.bio && <p className="text-ink-600 dark:text-ink-400 text-xs mt-0.5 line-clamp-1">{u.bio}</p>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Threads */}
              {(type === 'all' || type === 'threads') && data.threads?.length > 0 && (
                <div>
                  <h2 className="font-display font-semibold text-ink-900 dark:text-white mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-amber-500" />
                    Threads
                  </h2>
                  <div className="divide-y divide-ink-100 dark:divide-ink-800 border border-ink-100 dark:border-ink-800 rounded-2xl overflow-hidden">
                    {data.threads.map(thread => (
                      <ThreadCard key={thread._id} thread={thread} compact />
                    ))}
                  </div>
                </div>
              )}

              {/* No results */}
              {!data.users?.length && !data.threads?.length && (
                <div className="text-center py-16">
                  <p className="text-ink-400 text-sm">No results for "<strong className="text-ink-700 dark:text-ink-300">{debouncedQuery}</strong>"</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
