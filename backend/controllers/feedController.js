const Thread = require('../models/Thread');
const User = require('../models/User');

const FEED_PAGE_SIZE = 15;

const populateThread = (query, userId) =>
  query
    .populate('author', 'username displayName avatar isVerified')
    .lean()
    .then(threads =>
      threads.map(t => ({
        ...t,
        likeCount: t.likes?.length || 0,
        isLiked: userId ? t.likes?.some(id => id.toString() === userId.toString()) : false,
        isBookmarked: userId
          ? t.bookmarkedBy?.some(id => id.toString() === userId.toString())
          : false,
      }))
    );

exports.getGlobalFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const tag = req.query.tag;

    const filter = { isPublished: true };
    if (tag) filter.tags = tag;

    const [threads, total] = await Promise.all([
      populateThread(
        Thread.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * FEED_PAGE_SIZE)
          .limit(FEED_PAGE_SIZE),
        req.user?._id
      ),
      Thread.countDocuments(filter),
    ]);

    res.json({
      threads,
      pagination: {
        page,
        total,
        pages: Math.ceil(total / FEED_PAGE_SIZE),
        hasMore: page * FEED_PAGE_SIZE < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getFollowingFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const currentUser = await User.findById(req.user._id).select('following');

    if (currentUser.following.length === 0) {
      return res.json({
        threads: [],
        pagination: { page: 1, total: 0, pages: 0, hasMore: false },
        message: 'Follow some users to see their threads here',
      });
    }

    const filter = { author: { $in: currentUser.following }, isPublished: true };

    const [threads, total] = await Promise.all([
      populateThread(
        Thread.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * FEED_PAGE_SIZE)
          .limit(FEED_PAGE_SIZE),
        req.user._id
      ),
      Thread.countDocuments(filter),
    ]);

    res.json({
      threads,
      pagination: {
        page,
        total,
        pages: Math.ceil(total / FEED_PAGE_SIZE),
        hasMore: page * FEED_PAGE_SIZE < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getTrendingFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;

    const threads = await populateThread(
      Thread.find({ isPublished: true })
        .sort({ engagementScore: -1, createdAt: -1 })
        .skip((page - 1) * FEED_PAGE_SIZE)
        .limit(FEED_PAGE_SIZE),
      req.user?._id
    );

    const total = await Thread.countDocuments({ isPublished: true });

    res.json({
      threads,
      pagination: {
        page,
        total,
        pages: Math.ceil(total / FEED_PAGE_SIZE),
        hasMore: page * FEED_PAGE_SIZE < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getTrendingTags = async (req, res, next) => {
  try {
    const tags = await Thread.aggregate([
      { $match: { isPublished: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { tag: '$_id', count: 1, _id: 0 } },
    ]);

    res.json({ tags });
  } catch (error) {
    next(error);
  }
};
