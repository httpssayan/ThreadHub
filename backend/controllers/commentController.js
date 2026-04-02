const Comment = require('../models/Comment');
const Thread = require('../models/Thread');
const Notification = require('../models/Notification');

const COMMENTS_PER_PAGE = 20;

exports.getComments = async (req, res, next) => {
  try {
    const { threadId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const parentId = req.query.parent || null;

    const comments = await Comment.find({
      thread: threadId,
      parent: parentId,
      isDeleted: false,
    })
      .sort({ score: -1, createdAt: -1 })
      .skip((page - 1) * COMMENTS_PER_PAGE)
      .limit(COMMENTS_PER_PAGE)
      .populate('author', 'username displayName avatar isVerified');

    const total = await Comment.countDocuments({
      thread: threadId,
      parent: parentId,
      isDeleted: false,
    });

    const formatted = comments.map(c => ({
      ...c.toObject(),
      score: c.upvotes.length - c.downvotes.length,
      upvoteCount: c.upvotes.length,
      downvoteCount: c.downvotes.length,
      userVote: req.user
        ? c.upvotes.some(id => id.toString() === req.user._id.toString())
          ? 'up'
          : c.downvotes.some(id => id.toString() === req.user._id.toString())
          ? 'down'
          : null
        : null,
    }));

    res.json({
      comments: formatted,
      pagination: {
        page,
        total,
        hasMore: page * COMMENTS_PER_PAGE < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createComment = async (req, res, next) => {
  try {
    const { threadId } = req.params;
    const { content, parentId } = req.body;

    const thread = await Thread.findById(threadId);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });

    let ancestors = [];
    let depth = 0;

    if (parentId) {
      const parent = await Comment.findById(parentId);
      if (!parent) return res.status(404).json({ error: 'Parent comment not found' });
      if (parent.depth >= 4) {
        return res.status(400).json({ error: 'Maximum nesting depth reached' });
      }
      ancestors = [...parent.ancestors, parent._id];
      depth = parent.depth + 1;

      // Update parent reply count
      await Comment.findByIdAndUpdate(parentId, { $inc: { replyCount: 1 } });

      // Notify parent comment author
      if (parent.author.toString() !== req.user._id.toString()) {
        Notification.create({
          recipient: parent.author,
          sender: req.user._id,
          type: 'reply',
          thread: threadId,
          comment: parent._id,
          message: 'replied to your comment',
        }).catch(() => {});
      }
    }

    const comment = await Comment.create({
      thread: threadId,
      author: req.user._id,
      content,
      parent: parentId || null,
      ancestors,
      depth,
    });

    // Update thread comment count
    await Thread.findByIdAndUpdate(threadId, { $inc: { commentCount: 1 } });

    // Notify thread author
    if (thread.author.toString() !== req.user._id.toString() && !parentId) {
      Notification.create({
        recipient: thread.author,
        sender: req.user._id,
        type: 'comment',
        thread: threadId,
        comment: comment._id,
        message: `commented on your thread "${thread.title}"`,
      }).catch(() => {});
    }

    await comment.populate('author', 'username displayName avatar isVerified');

    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
};

exports.voteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { vote } = req.body; // 'up', 'down', or null (remove vote)

    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const userId = req.user._id;

    // Remove existing votes
    comment.upvotes.pull(userId);
    comment.downvotes.pull(userId);

    if (vote === 'up') comment.upvotes.push(userId);
    else if (vote === 'down') comment.downvotes.push(userId);

    await comment.save();

    res.json({
      score: comment.upvotes.length - comment.downvotes.length,
      upvoteCount: comment.upvotes.length,
      downvoteCount: comment.downvotes.length,
      userVote: vote || null,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Soft delete to preserve thread structure
    comment.isDeleted = true;
    comment.deletedAt = new Date();
    comment.content = '[deleted]';
    await comment.save();

    await Thread.findByIdAndUpdate(comment.thread, { $inc: { commentCount: -1 } });

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};
