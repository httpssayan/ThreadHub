import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userAPI } from '@/api';
import useAuthStore from '@/store/authStore';

export default function FollowButton({ username, initialFollowing = false, compact = false, onToggle }) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const handleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Optimistic update
    setIsFollowing(prev => !prev);
    setIsLoading(true);

    try {
      const res = await userAPI.follow(username);
      setIsFollowing(res.data.following);
      onToggle?.(res.data);
    } catch {
      setIsFollowing(prev => !prev); // Revert
      toast.error('Failed to update follow status');
    } finally {
      setIsLoading(false);
    }
  };

  if (compact) {
    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleFollow}
        disabled={isLoading}
        className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
          isFollowing
            ? 'border-ink-300 dark:border-ink-600 text-ink-600 dark:text-ink-400 hover:border-red-300 hover:text-red-500'
            : 'border-ink-900 dark:border-white bg-ink-900 dark:bg-white text-white dark:text-ink-900 hover:bg-ink-700'
        }`}
      >
        {isFollowing ? 'Following' : 'Follow'}
      </motion.button>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleFollow}
      disabled={isLoading}
      className={`font-semibold px-5 py-2 rounded-xl border transition-all text-sm ${
        isFollowing
          ? 'border-ink-300 dark:border-ink-600 text-ink-700 dark:text-ink-300 hover:border-red-300 hover:text-red-500 dark:hover:text-red-400'
          : 'bg-ink-900 dark:bg-white text-white dark:text-ink-900 border-transparent hover:bg-ink-700 dark:hover:bg-ink-100'
      }`}
    >
      {isLoading ? '...' : isFollowing ? 'Following' : 'Follow'}
    </motion.button>
  );
}
