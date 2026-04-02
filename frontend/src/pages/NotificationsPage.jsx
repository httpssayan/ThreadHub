// NotificationsPage.jsx
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, UserPlus, Share2, Check } from 'lucide-react';
import { notificationAPI } from '@/api';
import Avatar from '@/components/ui/Avatar';
import toast from 'react-hot-toast';

const TYPE_CONFIG = {
  like: { icon: Heart, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
  comment: { icon: MessageCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  reply: { icon: MessageCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  follow: { icon: UserPlus, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  share: { icon: Share2, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
};

export function NotificationsPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationAPI.getAll().then(r => r.data),
  });

  const markRead = useMutation({
    mutationFn: () => notificationAPI.markRead([]),
    onSuccess: () => { refetch(); toast.success('All marked as read'); },
  });

  const notifications = data?.notifications ?? [];

  return (
    <div>
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800 px-4 py-4 flex items-center justify-between">
        <h1 className="font-display font-bold text-xl text-ink-900 dark:text-white">Notifications</h1>
        {data?.unreadCount > 0 && (
          <button onClick={() => markRead.mutate()}
            className="flex items-center gap-1.5 text-xs font-medium text-amber-600 hover:text-amber-700 transition-colors">
            <Check size={14} />
            Mark all read
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="divide-y divide-ink-100 dark:divide-ink-800">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex gap-3 p-4 animate-pulse">
              <div className="w-10 h-10 bg-ink-200 dark:bg-ink-800 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-ink-200 dark:bg-ink-800 rounded w-2/3" />
                <div className="h-2 bg-ink-100 dark:bg-ink-800 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20 text-ink-400">
          <div className="text-4xl mb-3">🔔</div>
          <p className="text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="divide-y divide-ink-50 dark:divide-ink-800/50">
          {notifications.map((notif, i) => {
            const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.like;
            const Icon = config.icon;
            return (
              <motion.div
                key={notif._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`flex items-start gap-3 p-4 transition-colors ${
                  !notif.isRead ? 'bg-amber-50/50 dark:bg-amber-900/5' : 'hover:bg-ink-50 dark:hover:bg-ink-900/30'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <Avatar src={notif.sender?.avatar} name={notif.sender?.displayName} size="sm" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 ${config.bg} rounded-full flex items-center justify-center`}>
                    <Icon size={9} className={config.color} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink-800 dark:text-ink-200">
                    <Link to={`/${notif.sender?.username}`} className="font-semibold hover:underline">
                      {notif.sender?.displayName}
                    </Link>{' '}
                    {notif.message}
                    {notif.thread && (
                      <>
                        {' '}on{' '}
                        <Link to={`/thread/${notif.thread._id}`} className="font-medium text-amber-600 hover:underline">
                          {notif.thread.title}
                        </Link>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-ink-400 mt-0.5">
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </p>
                </div>
                {!notif.isRead && (
                  <div className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0 mt-2" />
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
