// ProfilePage.jsx
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Link2, CalendarDays, BadgeCheck } from 'lucide-react';
import { format } from 'date-fns';
import { userAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import Avatar from '@/components/ui/Avatar';
import FollowButton from '@/components/ui/FollowButton';
import ThreadCard from '@/components/thread/ThreadCard';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: me } = useAuthStore();
  const [followerCount, setFollowerCount] = useState(null);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => userAPI.getProfile(username).then(r => r.data),
  });

  const { data: threadsData, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['user-threads', username],
    queryFn: ({ pageParam = 1 }) => userAPI.getThreads(username, { page: pageParam }).then(r => r.data),
    getNextPageParam: (last) => last.pagination.hasMore ? last.pagination.page + 1 : undefined,
  });

  if (isLoading) return <ProfileSkeleton />;
  if (!profileData) return <div className="p-8 text-center text-ink-400">User not found</div>;

  const profile = profileData.user;
  const threads = threadsData?.pages.flatMap(p => p.threads) ?? [];
  const isOwnProfile = me?.username === username;
  const displayFollowerCount = followerCount ?? profile.followerCount;

  return (
    <div>
      {/* Cover / Header */}
      <div className="h-24 bg-gradient-to-br from-ink-900 via-ink-800 to-amber-900 dark:from-ink-800 dark:to-amber-900" />

      <div className="px-5 pb-4">
        {/* Avatar row */}
        <div className="flex items-end justify-between -mt-10 mb-4">
          <Avatar src={profile.avatar} name={profile.displayName} size="xl"
            className="ring-4 ring-white dark:ring-ink-950" />
          <div className="flex gap-2 pb-2">
            {isOwnProfile ? (
              <button className="text-sm font-semibold px-4 py-2 rounded-xl border border-ink-300 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                Edit profile
              </button>
            ) : (
              <FollowButton
                username={username}
                initialFollowing={profile.isFollowing}
                onToggle={data => setFollowerCount(data.followerCount)}
              />
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="font-display font-bold text-xl text-ink-900 dark:text-white">
              {profile.displayName}
            </h1>
            {profile.isVerified && <BadgeCheck size={18} className="text-amber-500" />}
          </div>
          <p className="text-ink-500 text-sm mb-3">@{profile.username}</p>

          {profile.bio && (
            <p className="text-ink-800 dark:text-ink-200 text-sm leading-relaxed mb-3">{profile.bio}</p>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-ink-500">
            {profile.location && (
              <span className="flex items-center gap-1"><MapPin size={12} />{profile.location}</span>
            )}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-amber-600 hover:underline">
                <Link2 size={12} />{profile.website.replace(/^https?:\/\//, '')}
              </a>
            )}
            <span className="flex items-center gap-1">
              <CalendarDays size={12} />Joined {format(new Date(profile.createdAt), 'MMMM yyyy')}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 border-b border-ink-100 dark:border-ink-800 pb-4 mb-1">
          {[
            { label: 'Threads', value: profile.threadCount },
            { label: 'Followers', value: displayFollowerCount },
            { label: 'Following', value: profile.followingCount },
          ].map(({ label, value }) => (
            <div key={label}>
              <span className="font-display font-bold text-ink-900 dark:text-white text-lg">{value ?? 0}</span>
              <span className="text-ink-500 text-xs ml-1">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Threads */}
      <div>
        {threads.length === 0 ? (
          <div className="py-16 text-center text-ink-400 text-sm">No threads yet</div>
        ) : (
          threads.map(thread => <ThreadCard key={thread._id} thread={thread} />)
        )}
        {hasNextPage && (
          <button onClick={() => fetchNextPage()}
            className="w-full py-4 text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors">
            Load more
          </button>
        )}
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-24 bg-ink-200 dark:bg-ink-800" />
      <div className="px-5 py-4">
        <div className="flex justify-between -mt-8 mb-4">
          <div className="w-20 h-20 bg-ink-300 dark:bg-ink-700 rounded-full ring-4 ring-white dark:ring-ink-950" />
          <div className="w-24 h-9 bg-ink-200 dark:bg-ink-800 rounded-xl mt-4" />
        </div>
        <div className="space-y-2">
          <div className="h-5 bg-ink-200 dark:bg-ink-800 rounded w-36" />
          <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-24" />
          <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-64 mt-2" />
        </div>
      </div>
    </div>
  );
}
