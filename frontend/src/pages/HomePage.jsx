import { useState, useCallback } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Users, TrendingUp, Hash } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { feedAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import ThreadCard from '@/components/thread/ThreadCard';
import { useInfiniteScroll } from '@/hooks';

const TABS = [
  { id: 'global', label: 'Latest', icon: Sparkles },
  { id: 'following', label: 'Following', icon: Users, auth: true },
  { id: 'trending', label: 'Trending', icon: TrendingUp },
];

const fetchers = {
  global: (page, tag) => feedAPI.global({ page, tag }).then(r => r.data),
  following: (page) => feedAPI.following({ page }).then(r => r.data),
  trending: (page) => feedAPI.trending({ page }).then(r => r.data),
};

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('global');
  const tag = searchParams.get('tag');

  const {
    data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch,
  } = useInfiniteQuery({
    queryKey: ['feed', activeTab, tag],
    queryFn: ({ pageParam = 1 }) => fetchers[activeTab](pageParam, tag),
    getNextPageParam: (last) => last.pagination.hasMore ? last.pagination.page + 1 : undefined,
  });

  const sentinelRef = useInfiniteScroll(
    useCallback(() => fetchNextPage(), [fetchNextPage]),
    hasNextPage,
    isFetchingNextPage
  );

  const threads = data?.pages.flatMap(p => p.threads) ?? [];

  const handleDelete = (id) => refetch();

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800">
        <div className="px-4 pt-4 pb-0">
          {tag && (
            <div className="flex items-center gap-2 mb-3">
              <Hash size={16} className="text-amber-500" />
              <span className="font-display font-bold text-ink-900 dark:text-white">#{tag}</span>
              <a href="/" className="text-xs text-ink-400 hover:text-ink-700 ml-auto">Clear</a>
            </div>
          )}
          <div className="flex gap-1">
            {TABS.filter(t => !t.auth || isAuthenticated).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative ${
                  activeTab === id
                    ? 'text-ink-900 dark:text-white'
                    : 'text-ink-500 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-300'
                }`}
              >
                <Icon size={15} />
                {label}
                {activeTab === id && (
                  <motion.div
                    layoutId="feed-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Feed */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <FeedSkeleton key="skeleton" />
        ) : threads.length === 0 ? (
          <EmptyFeed key="empty" tab={activeTab} />
        ) : (
          <motion.div key="feed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {threads.map((thread) => (
              <ThreadCard key={thread._id} thread={thread} onDelete={handleDelete} />
            ))}

            {/* Infinite scroll sentinel */}
            <div ref={sentinelRef} className="py-4 text-center text-ink-400 text-sm">
              {isFetchingNextPage ? (
                <LoadingDots />
              ) : !hasNextPage ? (
                <span className="text-ink-300 dark:text-ink-700 text-xs">— End of feed —</span>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="divide-y divide-ink-100 dark:divide-ink-800">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="p-5 animate-pulse">
          <div className="flex gap-3 mb-3">
            <div className="w-10 h-10 bg-ink-200 dark:bg-ink-800 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-ink-200 dark:bg-ink-800 rounded w-32" />
              <div className="h-2 bg-ink-100 dark:bg-ink-800 rounded w-20" />
            </div>
          </div>
          <div className="h-5 bg-ink-200 dark:bg-ink-800 rounded w-3/4 mb-3" />
          <div className="space-y-2">
            <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded" />
            <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyFeed({ tab }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center px-8"
    >
      <div className="text-5xl mb-4">
        {tab === 'following' ? '👥' : tab === 'trending' ? '🔥' : '✨'}
      </div>
      <h3 className="font-display font-bold text-xl text-ink-900 dark:text-white mb-2">
        {tab === 'following' ? 'Your feed is empty' : 'Nothing here yet'}
      </h3>
      <p className="text-ink-500 text-sm max-w-xs leading-relaxed">
        {tab === 'following'
          ? 'Follow some interesting people to see their threads here.'
          : 'Be the first to post something great.'}
      </p>
    </motion.div>
  );
}

function LoadingDots() {
  return (
    <div className="flex justify-center gap-1 py-2">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 bg-ink-300 dark:bg-ink-600 rounded-full"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
