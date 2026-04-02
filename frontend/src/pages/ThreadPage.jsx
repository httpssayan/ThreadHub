import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BadgeCheck, Heart, MessageCircle, Share2, Bookmark, Send, ChevronUp, ChevronDown } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import { threadAPI, commentAPI, bookmarkAPI } from '@/api';
import useAuthStore from '@/store/authStore';
import Avatar from '@/components/ui/Avatar';
import FollowButton from '@/components/ui/FollowButton';

export default function ThreadPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['thread', id],
    queryFn: () => threadAPI.get(id).then(r => {
      const t = r.data.thread;
      setLiked(t.isLiked);
      setLikeCount(t.likeCount);
      setBookmarked(t.isBookmarked);
      return t;
    }),
  });

  const { data: commentsData, refetch: refetchComments } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => commentAPI.getComments(id, { parent: null }).then(r => r.data),
    enabled: !!data,
  });

  const commentMutation = useMutation({
    mutationFn: (content) => commentAPI.create(id, { content }),
    onSuccess: () => {
      setCommentText('');
      refetchComments();
      toast.success('Comment posted');
    },
    onError: () => toast.error('Failed to post comment'),
  });

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Sign in to like threads'); return; }
    setLiked(l => !l);
    setLikeCount(c => liked ? c - 1 : c + 1);
    try { await threadAPI.like(id); } catch { setLiked(l => !l); setLikeCount(c => liked ? c + 1 : c - 1); }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) return;
    setBookmarked(b => !b);
    try {
      await bookmarkAPI.toggle(id);
      toast.success(bookmarked ? 'Removed from bookmarks' : 'Saved!');
    } catch { setBookmarked(b => !b); }
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href).catch(() => {});
    toast.success('Link copied!');
  };

  if (isLoading) return <ThreadSkeleton />;
  if (!data) return <div className="p-8 text-center text-ink-500">Thread not found</div>;

  const thread = data;

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800 px-4 py-3 flex items-center gap-3">
        <Link to="/" className="p-2 rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors text-ink-600 dark:text-ink-400">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-display font-bold text-sm text-ink-900 dark:text-white line-clamp-1">{thread.title}</h1>
          <p className="text-xs text-ink-500">{thread.commentCount} comments</p>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {/* Author */}
        <div className="flex items-center justify-between mb-5">
          <Link to={`/${thread.author?.username}`} className="flex items-center gap-3 group">
            <Avatar src={thread.author?.avatar} name={thread.author?.displayName} size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-ink-900 dark:text-white group-hover:underline text-sm">
                  {thread.author?.displayName}
                </span>
                {thread.author?.isVerified && <BadgeCheck size={14} className="text-amber-500" />}
              </div>
              <span className="text-xs text-ink-500">@{thread.author?.username}</span>
            </div>
          </Link>
          {user?.username !== thread.author?.username && (
            <FollowButton username={thread.author?.username} initialFollowing={false} compact />
          )}
        </div>

        {/* Title */}
        <h1 className="font-display font-bold text-3xl text-ink-900 dark:text-white leading-tight mb-2">
          {thread.title}
        </h1>
        <div className="flex items-center gap-3 text-xs text-ink-400 mb-6">
          <span>{format(new Date(thread.createdAt), 'MMMM d, yyyy')}</span>
          {thread.isEdited && <span className="italic">(edited)</span>}
          <span>·</span>
          <span>{thread.viewCount} views</span>
        </div>

        {/* Tags */}
        {thread.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {thread.tags.map(tag => (
              <Link key={tag} to={`/?tag=${tag}`}
                className="text-xs bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full font-medium hover:bg-amber-100 transition-colors">
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Segments */}
        <div className="space-y-6 mb-8">
          {thread.segments?.map((segment, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <span className="w-6 h-6 bg-ink-100 dark:bg-ink-800 rounded-full flex items-center justify-center text-xs font-mono font-bold text-ink-600 dark:text-ink-400">
                  {i + 1}
                </span>
                {i < thread.segments.length - 1 && (
                  <div className="flex-1 w-px bg-ink-200 dark:bg-ink-700 min-h-4" />
                )}
              </div>
              <div className="flex-1 pb-2">
                <div className="text-ink-800 dark:text-ink-200 leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{segment.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-2 py-4 border-y border-ink-100 dark:border-ink-800 mb-8">
          <motion.button whileTap={{ scale: 0.9 }} onClick={handleLike}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              liked ? 'bg-red-50 dark:bg-red-900/20 text-red-500' : 'hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500'
            }`}>
            <Heart size={16} className={liked ? 'fill-current' : ''} />
            {likeCount}
          </motion.button>

          <button
            onClick={() => document.getElementById('comment-input')?.focus()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
            <MessageCircle size={16} />
            {thread.commentCount}
          </button>

          <button onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
            <Share2 size={16} />
            Share
          </button>

          <div className="flex-1" />

          <motion.button whileTap={{ scale: 0.9 }} onClick={handleBookmark}
            className={`p-2 rounded-xl transition-colors ${
              bookmarked ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800'
            }`}>
            <Bookmark size={18} className={bookmarked ? 'fill-current' : ''} />
          </motion.button>
        </div>

        {/* Comments */}
        <div id="comments">
          <h2 className="font-display font-bold text-lg text-ink-900 dark:text-white mb-4">
            Discussion ({thread.commentCount})
          </h2>

          {/* Comment input */}
          {isAuthenticated ? (
            <div className="flex gap-3 mb-6">
              <Avatar src={user?.avatar} name={user?.displayName} size="sm" className="flex-shrink-0 mt-1" />
              <div className="flex-1 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-xl focus-within:border-amber-400 transition-colors">
                <textarea
                  id="comment-input"
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={3}
                  className="w-full p-3 bg-transparent text-ink-900 dark:text-white placeholder-ink-400 focus:outline-none text-sm resize-none"
                />
                <div className="flex justify-between items-center px-3 pb-2">
                  <span className="text-xs text-ink-400 font-mono">{commentText.length}/500</span>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => commentText.trim() && commentMutation.mutate(commentText.trim())}
                    disabled={!commentText.trim() || commentMutation.isPending}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Send size={12} />
                    {commentMutation.isPending ? 'Posting...' : 'Reply'}
                  </motion.button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-ink-50 dark:bg-ink-900 rounded-xl p-4 text-center text-sm text-ink-500 mb-6">
              <Link to="/login" className="text-amber-600 font-semibold hover:underline">Sign in</Link> to join the discussion
            </div>
          )}

          {/* Comments list */}
          <div className="space-y-4">
            {commentsData?.comments?.map(comment => (
              <CommentItem key={comment._id} comment={comment} threadId={id} onReply={refetchComments} />
            ))}
            {commentsData?.comments?.length === 0 && (
              <div className="text-center py-8 text-ink-400 text-sm">No comments yet. Be the first!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentItem({ comment, threadId, onReply, depth = 0 }) {
  const { user, isAuthenticated } = useAuthStore();
  const [vote, setVote] = useState(comment.userVote);
  const [score, setScore] = useState(comment.score);
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);

  const handleVote = async (newVote) => {
    if (!isAuthenticated) return;
    const oldVote = vote;
    const oldScore = score;
    const actualVote = vote === newVote ? null : newVote;
    setVote(actualVote);
    setScore(s => {
      let delta = 0;
      if (oldVote === 'up') delta -= 1;
      if (oldVote === 'down') delta += 1;
      if (actualVote === 'up') delta += 1;
      if (actualVote === 'down') delta -= 1;
      return s + delta;
    });
    try { await commentAPI.vote(comment._id, actualVote); }
    catch { setVote(oldVote); setScore(oldScore); }
  };

  const loadReplies = async () => {
    if (!showReplies && comment.replyCount > 0) {
      const res = await commentAPI.getComments(threadId, { parent: comment._id });
      setReplies(res.data.comments);
    }
    setShowReplies(s => !s);
  };

  const submitReply = async () => {
    if (!replyText.trim()) return;
    await commentAPI.create(threadId, { content: replyText.trim(), parentId: comment._id });
    setReplyText('');
    setShowReply(false);
    loadReplies();
    onReply();
  };

  return (
    <div className={`${depth > 0 ? 'ml-6 pl-4 border-l-2 border-ink-100 dark:border-ink-800' : ''}`}>
      <div className="flex gap-3">
        <Link to={`/${comment.author?.username}`} className="flex-shrink-0">
          <Avatar src={comment.author?.avatar} name={comment.author?.displayName} size="sm" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Link to={`/${comment.author?.username}`}
              className="text-sm font-semibold text-ink-900 dark:text-white hover:underline">
              {comment.author?.displayName}
            </Link>
            <span className="text-xs text-ink-400">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-ink-700 dark:text-ink-300 text-sm leading-relaxed mb-2">
            {comment.isDeleted ? <span className="italic text-ink-400">[deleted]</span> : comment.content}
          </p>

          {/* Comment actions */}
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5 bg-ink-50 dark:bg-ink-800 rounded-lg">
              <button onClick={() => handleVote('up')}
                className={`p-1.5 rounded-l-lg transition-colors ${vote === 'up' ? 'text-amber-500' : 'text-ink-400 hover:text-ink-700 dark:hover:text-ink-200'}`}>
                <ChevronUp size={14} />
              </button>
              <span className={`text-xs font-mono font-semibold min-w-4 text-center ${score > 0 ? 'text-amber-600' : score < 0 ? 'text-red-500' : 'text-ink-500'}`}>
                {score}
              </span>
              <button onClick={() => handleVote('down')}
                className={`p-1.5 rounded-r-lg transition-colors ${vote === 'down' ? 'text-red-500' : 'text-ink-400 hover:text-ink-700 dark:hover:text-ink-200'}`}>
                <ChevronDown size={14} />
              </button>
            </div>

            {isAuthenticated && depth < 4 && (
              <button onClick={() => setShowReply(s => !s)}
                className="text-xs text-ink-400 hover:text-ink-700 dark:hover:text-ink-300 px-2 py-1.5 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors font-medium">
                Reply
              </button>
            )}

            {comment.replyCount > 0 && (
              <button onClick={loadReplies}
                className="text-xs text-amber-600 hover:text-amber-700 px-2 py-1.5 rounded-lg transition-colors font-medium">
                {showReplies ? 'Hide' : `${comment.replyCount} ${comment.replyCount === 1 ? 'reply' : 'replies'}`}
              </button>
            )}
          </div>

          {/* Reply input */}
          <AnimatePresence>
            {showReply && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitReply()}
                  placeholder="Write a reply..."
                  autoFocus
                  className="flex-1 text-sm bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400 text-ink-900 dark:text-white placeholder-ink-400"
                />
                <button onClick={submitReply}
                  className="bg-amber-500 hover:bg-amber-600 text-white p-2 rounded-xl transition-colors">
                  <Send size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nested replies */}
          <AnimatePresence>
            {showReplies && replies.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 space-y-3">
                {replies.map(reply => (
                  <CommentItem key={reply._id} comment={reply} threadId={threadId} onReply={onReply} depth={depth + 1} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ThreadSkeleton() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="flex gap-3">
        <div className="w-10 h-10 bg-ink-200 dark:bg-ink-800 rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-ink-200 dark:bg-ink-800 rounded w-32" />
          <div className="h-2 bg-ink-100 dark:bg-ink-800 rounded w-20" />
        </div>
      </div>
      <div className="h-8 bg-ink-200 dark:bg-ink-800 rounded w-3/4" />
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-4 bg-ink-100 dark:bg-ink-800 rounded" />
        ))}
      </div>
    </div>
  );
}
