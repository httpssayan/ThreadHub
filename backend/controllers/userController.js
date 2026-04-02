const User = require('../models/User');
const Thread = require('../models/Thread');
const Notification = require('../models/Notification');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -bookmarks')
      .lean();

    if (!user) return res.status(404).json({ error: 'User not found' });

    const threadCount = await Thread.countDocuments({ author: user._id, isPublished: true });

    const isFollowing = req.user
      ? (await User.findById(req.user._id)).isFollowing(user._id)
      : false;

    res.json({
      user: {
        ...user,
        threadCount,
        isFollowing,
        followerCount: user.followers.length,
        followingCount: user.following.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, website, location, avatar } = req.body;
    const allowedUpdates = {};
    if (displayName !== undefined) allowedUpdates.displayName = displayName;
    if (bio !== undefined) allowedUpdates.bio = bio;
    if (website !== undefined) allowedUpdates.website = website;
    if (location !== undefined) allowedUpdates.location = location;
    if (avatar !== undefined) allowedUpdates.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.followUser = async (req, res, next) => {
  try {
    const { username } = req.params;

    if (username === req.user.username) {
      return res.status(400).json({ error: 'You cannot follow yourself' });
    }

    const targetUser = await User.findOne({ username });
    if (!targetUser) return res.status(404).json({ error: 'User not found' });

    const currentUser = await User.findById(req.user._id);
    const isFollowing = currentUser.isFollowing(targetUser._id);

    if (isFollowing) {
      currentUser.following.pull(targetUser._id);
      targetUser.followers.pull(req.user._id);
    } else {
      currentUser.following.push(targetUser._id);
      targetUser.followers.push(req.user._id);

      Notification.create({
        recipient: targetUser._id,
        sender: req.user._id,
        type: 'follow',
        message: 'started following you',
      }).catch(() => {});
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.json({
      following: !isFollowing,
      followerCount: targetUser.followers.length,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFollowers = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'username displayName avatar bio isVerified');

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ users: user.followers });
  } catch (error) {
    next(error);
  }
};

exports.getFollowing = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('following', 'username displayName avatar bio isVerified');

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ users: user.following });
  } catch (error) {
    next(error);
  }
};

exports.getSuggestedUsers = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const suggestions = await User.find({
      _id: { $nin: [...currentUser.following, req.user._id] },
      isActive: true,
    })
      .sort({ followers: -1 })
      .limit(5)
      .select('username displayName avatar bio isVerified followers');

    res.json({ users: suggestions });
  } catch (error) {
    next(error);
  }
};
