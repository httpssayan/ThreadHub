const Notification = require('../models/Notification');
const Thread = require('../models/Thread');
const User = require('../models/User');

// ===== NOTIFICATION CONTROLLER =====

exports.getNotifications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;

    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('sender', 'username displayName avatar')
      .populate('thread', 'title slug')
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    res.json({ notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

exports.markNotificationsRead = async (req, res, next) => {
  try {
    const { ids } = req.body;

    const filter = { recipient: req.user._id };
    if (ids?.length) filter._id = { $in: ids };

    await Notification.updateMany(filter, { isRead: true });
    res.json({ message: 'Notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });
    res.json({ count });
  } catch (error) {
    next(error);
  }
};

// ===== BOOKMARK CONTROLLER =====

exports.toggleBookmark = async (req, res, next) => {
  try {
    const { threadId } = req.params;

    const thread = await Thread.findById(threadId);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    const user = await User.findById(req.user._id);
    const isBookmarked = user.bookmarks.some(id => id.toString() === threadId);

    if (isBookmarked) {
      user.bookmarks.pull(threadId);
      thread.bookmarkedBy.pull(req.user._id);
    } else {
      user.bookmarks.push(threadId);
      thread.bookmarkedBy.push(req.user._id);
    }

    await Promise.all([user.save(), thread.save()]);

    res.json({ bookmarked: !isBookmarked });
  } catch (error) {
    next(error);
  }
};

exports.getBookmarks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 15;

    const user = await User.findById(req.user._id).select('bookmarks');
    const totalBookmarks = user.bookmarks.length;

    const bookmarkedIds = user.bookmarks.slice((page - 1) * limit, page * limit);

    const threads = await Thread.find({ _id: { $in: bookmarkedIds }, isPublished: true })
      .populate('author', 'username displayName avatar isVerified')
      .lean();

    res.json({
      threads: threads.map(t => ({ ...t, likeCount: t.likes?.length || 0, isBookmarked: true })),
      pagination: {
        page,
        total: totalBookmarks,
        hasMore: page * limit < totalBookmarks,
      },
    });
  } catch (error) {
    next(error);
  }
};
