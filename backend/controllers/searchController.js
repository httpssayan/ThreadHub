const Thread = require('../models/Thread');
const User = require('../models/User');

exports.search = async (req, res, next) => {
  try {
    const { q, type = 'all', tag, page = 1 } = req.query;
    const limit = 10;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const results = {};

    if (type === 'all' || type === 'threads') {
      const threadFilter = {
        $text: { $search: q },
        isPublished: true,
        ...(tag && { tags: tag }),
      };

      results.threads = await Thread.find(threadFilter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('author', 'username displayName avatar isVerified')
        .lean();

      results.threads = results.threads.map(t => ({
        ...t,
        likeCount: t.likes?.length || 0,
      }));
    }

    if (type === 'all' || type === 'users') {
      results.users = await User.find({
        $or: [
          { username: { $regex: q, $options: 'i' } },
          { displayName: { $regex: q, $options: 'i' } },
        ],
        isActive: true,
      })
        .select('username displayName avatar bio isVerified followers')
        .limit(8)
        .lean();

      results.users = results.users.map(u => ({
        ...u,
        followerCount: u.followers?.length || 0,
        isFollowing: req.user
          ? u.followers?.some(id => id.toString() === req.user._id.toString())
          : false,
      }));
    }

    res.json(results);
  } catch (error) {
    next(error);
  }
};
