import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { TrendingUp, Hash } from 'lucide-react';
import { feedAPI, userAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import Avatar from '@/components/ui/Avatar';
import FollowButton from '@/components/ui/FollowButton';

export default function RightPanel() {
  const { isAuthenticated } = useAuthStore();

  const { data: tagsData } = useQuery({
    queryKey: ['trending-tags'],
    queryFn: () => feedAPI.tags().then(r => r.data),
    staleTime: 1000 * 60 * 5,
  });

  const { data: suggestionsData } = useQuery({
    queryKey: ['user-suggestions'],
    queryFn: () => userAPI.getSuggestions().then(r => r.data),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="p-4 flex flex-col gap-6 pt-6">
      {/* Trending Tags */}
      <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-800 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-ink-100 dark:border-ink-800">
          <TrendingUp size={16} className="text-amber-500" />
          <h2 className="font-display font-semibold text-ink-900 dark:text-white text-sm">Trending Topics</h2>
        </div>
        <div className="divide-y divide-ink-50 dark:divide-ink-800">
          {tagsData?.tags?.slice(0, 8).map((item, i) => (
            <Link
              key={item.tag}
              to={`/?tag=${item.tag}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors group"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-400 w-4">{i + 1}</span>
                <div>
                  <div className="flex items-center gap-1">
                    <Hash size={12} className="text-amber-500" />
                    <span className="text-sm font-medium text-ink-800 dark:text-ink-200 group-hover:text-ink-900 dark:group-hover:text-white">
                      {item.tag}
                    </span>
                  </div>
                  <span className="text-xs text-ink-400">{item.count} threads</span>
                </div>
              </div>
            </Link>
          ))}
          {!tagsData && (
            <div className="px-4 py-8 text-center text-ink-400 text-sm">Loading...</div>
          )}
        </div>
      </div>

      {/* Who to Follow */}
      {isAuthenticated && suggestionsData?.users?.length > 0 && (
        <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-ink-100 dark:border-ink-800">
            <h2 className="font-display font-semibold text-ink-900 dark:text-white text-sm">Who to Follow</h2>
          </div>
          <div className="divide-y divide-ink-50 dark:divide-ink-800">
            {suggestionsData.users.map(user => (
              <div key={user._id} className="flex items-center gap-3 px-4 py-3">
                <Link to={`/${user.username}`}>
                  <Avatar src={user.avatar} name={user.displayName} size="sm" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/${user.username}`} className="block">
                    <p className="text-sm font-semibold text-ink-900 dark:text-white truncate hover:underline">
                      {user.displayName}
                    </p>
                    <p className="text-xs text-ink-500 truncate">@{user.username}</p>
                  </Link>
                </div>
                <FollowButton username={user.username} initialFollowing={false} compact />
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-ink-400 px-1 leading-relaxed">
        © 2025 ThreadHub · <Link to="/about" className="hover:underline">About</Link>
      </p>
    </div>
  );
}
