import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, BadgeCheck, Pencil } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { threadAPI, bookmarkAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import Avatar from '@/components/ui/Avatar';

export default function ThreadCard({ thread: initialThread, onDelete, compact = false }) {
  const [thread, setThread] = useState(initialThread);
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const isAuthor = user?._id === thread.author?._id;
  const previewSegments = compact ? thread.segments?.slice(0, 1) : thread.segments?.slice(0, 2);

  const handleLike = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }

    // Optimistic update
    const wasLiked = thread.isLiked;
    setThread(t => ({
      ...t,
      isLiked: !wasLiked,
      likeCount: wasLiked ? t.likeCount - 1 : t.likeCount + 1,
    }));

    try {
      await threadAPI.like(thread._id);
    } catch {
      setThread(t => ({
        ...t,
        isLiked: wasLiked,
        likeCount: wasLiked ? t.likeCount + 1 : t.likeCount - 1,
      }));
    }
  };

  const handleBookmark = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }

    const wasBookmarked = thread.isBookmarked;
    setThread(t => ({ ...t, isBookmarked: !wasBookmarked }));

    try {
      await bookmarkAPI.toggle(thread._id);
      toast.success(wasBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks');
    } catch {
      setThread(t => ({ ...t, isBookmarked: wasBookmarked }));
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/thread/${thread._id}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    toast.success('Link copied!');
    threadAPI.share(thread._id).catch(() => {});
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!confirm('Delete this thread?')) return;
    try {
      await threadAPI.delete(thread._id);
      toast.success('Thread deleted');
      onDelete?.(thread._id);
    } catch {
      toast.error('Failed to delete thread');
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-ink-100 dark:border-ink-800 hover:bg-ink-50/50 dark:hover:bg-ink-900/50 transition-colors"
    >
      <Link to={`/thread/${thread._id}`} className="block p-4 md:p-5">
        {/* Author row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/${thread.author?.username}`}
              onClick={e => e.stopPropagation()}
              className="flex-shrink-0"
            >
              <Avatar src={thread.author?.avatar} name={thread.author?.displayName} size="md" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/${thread.author?.username}`}
                  onClick={e => e.stopPropagation()}
                  className="font-semibold text-ink-900 dark:text-white text-sm hover:underline truncate"
                >
                  {thread.author?.displayName}
                </Link>
                {thread.author?.isVerified && (
                  <BadgeCheck size={14} className="text-amber-500 flex-shrink-0" />
                )}
                <span className="text-ink-400 text-sm">·</span>
                <span className="text-ink-400 text-sm flex-shrink-0">
                  {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                </span>
                {thread.isEdited && (
                  <span className="text-ink-400 text-xs">(edited)</span>
                )}
              </div>
              <span className="text-ink-500 text-xs">@{thread.author?.username}</span>
            </div>
          </div>

          {/* Actions menu */}
          {isAuthor && (
            <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.preventDefault()}>
              <Link
                to={`/thread/${thread._id}/edit`}
                className="p-1.5 rounded-lg text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
              >
                <Pencil size={14} />
              </Link>
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <MoreHorizontal size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Title */}
        <h2 className="font-display font-bold text-ink-900 dark:text-white text-lg leading-snug mb-3">
          {thread.title}
        </h2>

        {/* Thread segments */}
        <div className="space-y-3 mb-3">
          {previewSegments?.map((segment, i) => (
            <div key={i} className={`text-ink-700 dark:text-ink-300 text-sm leading-relaxed ${
              i > 0 ? 'pl-4 border-l-2 border-ink-200 dark:border-ink-700' : ''
            }`}>
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold text-ink-900 dark:text-white">{children}</strong>,
                  code: ({ children }) => <code className="bg-ink-100 dark:bg-ink-800 px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                  a: ({ children, href }) => <a href={href} className="text-amber-600 hover:underline" onClick={e => e.stopPropagation()}>{children}</a>,
                }}
              >
                {segment.content}
              </ReactMarkdown>
            </div>
          ))}
        </div>

        {/* More segments indicator */}
        {thread.segments?.length > (compact ? 1 : 2) && (
          <div className="text-amber-600 text-sm font-medium mb-3">
            +{thread.segments.length - (compact ? 1 : 2)} more segments
          </div>
        )}

        {/* Tags */}
        {thread.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4" onClick={e => e.preventDefault()}>
            {thread.tags.map(tag => (
              <Link
                key={tag}
                to={`/?tag=${tag}`}
                className="text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full font-medium hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Actions bar */}
        <div className="flex items-center gap-1 pt-1" onClick={e => e.preventDefault()}>
          {/* Like */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors group ${
              thread.isLiked
                ? 'text-red-500'
                : 'text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
            }`}
          >
            <Heart size={16} className={thread.isLiked ? 'fill-current' : ''} />
            <span className="text-xs">{thread.likeCount || 0}</span>
          </motion.button>

          {/* Comment */}
          <Link
            to={`/thread/${thread._id}#comments`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-ink-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          >
            <MessageCircle size={16} />
            <span className="text-xs">{thread.commentCount || 0}</span>
          </Link>

          {/* Share */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-ink-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
          >
            <Share2 size={16} />
            <span className="text-xs">{thread.shareCount || 0}</span>
          </motion.button>

          <div className="flex-1" />

          {/* Bookmark */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleBookmark}
            className={`p-1.5 rounded-lg transition-colors ${
              thread.isBookmarked
                ? 'text-amber-500'
                : 'text-ink-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
            }`}
          >
            <Bookmark size={16} className={thread.isBookmarked ? 'fill-current' : ''} />
          </motion.button>
        </div>
      </Link>
    </motion.article>
  );
}
