const Thread = require('../models/Thread');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

const THREADS_PER_PAGE = 15;

const formatThread = (thread, userId) => {
  const obj = thread.toObject ? thread.toObject() : thread;
  return {
    ...obj,
    likeCount: obj.likes?.length || 0,
    isLiked: userId ? obj.likes?.some(id => id.toString() === userId.toString()) : false,
    isBookmarked: userId ? obj.bookmarkedBy?.some(id => id.toString() === userId.toString()) : false,
  };
};

exports.createThread = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { title, segments, tags } = req.body;

    const thread = await Thread.create({
      author: req.user._id,
      title,
      segments: segments.map((s, i) => ({ ...s, order: i })),
      tags: tags || [],
    });

    await thread.populate('author', 'username displayName avatar isVerified');

    res.status(201).json({ thread: formatThread(thread, req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.getThread = async (req, res, next) => {
  try {
    const thread = await Thread.findOne({
      $or: [{ _id: req.params.id }, { slug: req.params.id }],
      isPublished: true,
    }).populate('author', 'username displayName avatar isVerified followers');

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    // Increment view count (non-blocking)
    Thread.findByIdAndUpdate(thread._id, { $inc: { viewCount: 1 } }).exec();

    res.json({ thread: formatThread(thread, req.user?._id) });
  } catch (error) {
    next(error);
  }
};

exports.updateThread = async (req, res, next) => {
  try {
    const thread = await Thread.findById(req.params.id);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    if (thread.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to edit this thread' });
    }

    const { title, segments, tags } = req.body;
    if (title) thread.title = title;
    if (segments) thread.segments = segments.map((s, i) => ({ ...s, order: i }));
    if (tags !== undefined) thread.tags = tags;
    thread.isEdited = true;
    thread.editedAt = new Date();

    await thread.save();
    await thread.populate('author', 'username displayName avatar isVerified');

    res.json({ thread: formatThread(thread, req.user._id) });
  } catch (error) {
    next(error);
  }
};

exports.deleteThread = async (req, res, next) => {
  try {
    const thread = await Thread.findById(req.params.id);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    if (thread.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await thread.deleteOne();
    await Comment.deleteMany({ thread: req.params.id });

    res.json({ message: 'Thread deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.likeThread = async (req, res, next) => {
  try {
    const thread = await Thread.findById(req.params.id);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    const userId = req.user._id;
    const isLiked = thread.likes.some(id => id.toString() === userId.toString());

    if (isLiked) {
      thread.likes.pull(userId);
    } else {
      thread.likes.push(userId);
      // Notify author (non-blocking)
      if (thread.author.toString() !== userId.toString()) {
        Notification.create({
          recipient: thread.author,
          sender: userId,
          type: 'like',
          thread: thread._id,
          message: `liked your thread "${thread.title}"`,
        }).catch(() => {});
      }
    }

    await thread.save();

    res.json({
      liked: !isLiked,
      likeCount: thread.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

exports.shareThread = async (req, res, next) => {
  try {
    const thread = await Thread.findByIdAndUpdate(
      req.params.id,
      { $inc: { shareCount: 1 } },
      { new: true }
    );
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    res.json({ shareCount: thread.shareCount });
  } catch (error) {
    next(error);
  }
};

exports.getUserThreads = async (req, res, next) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page) || 1;

    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const threads = await Thread.find({ author: user._id, isPublished: true })
      .sort({ isPinned: -1, createdAt: -1 })
      .skip((page - 1) * THREADS_PER_PAGE)
      .limit(THREADS_PER_PAGE)
      .populate('author', 'username displayName avatar isVerified');

    const total = await Thread.countDocuments({ author: user._id, isPublished: true });

    res.json({
      threads: threads.map(t => formatThread(t, req.user?._id)),
      pagination: {
        page,
        total,
        pages: Math.ceil(total / THREADS_PER_PAGE),
        hasMore: page * THREADS_PER_PAGE < total,
      },
    });
  } catch (error) {
    next(error);
  }
};
