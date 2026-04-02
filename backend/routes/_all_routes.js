// ============================================================
// routes/threads.js
// ============================================================
const express = require('express');
const threadRouter = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const tc = require('../controllers/threadController');
const { body } = require('express-validator');

threadRouter.post('/', authenticate, [
  body('title').trim().isLength({ min: 1, max: 150 }),
  body('segments').isArray({ min: 1 }),
  body('segments.*.content').trim().isLength({ min: 1, max: 1000 }),
], tc.createThread);

threadRouter.get('/:id', optionalAuth, tc.getThread);
threadRouter.put('/:id', authenticate, tc.updateThread);
threadRouter.delete('/:id', authenticate, tc.deleteThread);
threadRouter.post('/:id/like', authenticate, tc.likeThread);
threadRouter.post('/:id/share', optionalAuth, tc.shareThread);

module.exports = threadRouter;

// ============================================================
// routes/users.js
// ============================================================
const userRouter = express.Router();
const { authenticate: auth, optionalAuth: optAuth } = require('../middleware/auth');
const uc = require('../controllers/userController');

userRouter.get('/suggestions', auth, uc.getSuggestedUsers);
userRouter.get('/:username', optAuth, uc.getProfile);
userRouter.put('/me', auth, uc.updateProfile);
userRouter.post('/:username/follow', auth, uc.followUser);
userRouter.get('/:username/followers', uc.getFollowers);
userRouter.get('/:username/following', uc.getFollowing);
userRouter.get('/:username/threads', optAuth, tc.getUserThreads);

module.exports = userRouter;

// ============================================================
// routes/comments.js
// ============================================================
const commentRouter = express.Router();
const { authenticate: authC, optionalAuth: optAuthC } = require('../middleware/auth');
const cc = require('../controllers/commentController');

commentRouter.get('/thread/:threadId', optAuthC, cc.getComments);
commentRouter.post('/thread/:threadId', authC, cc.createComment);
commentRouter.post('/:commentId/vote', authC, cc.voteComment);
commentRouter.delete('/:commentId', authC, cc.deleteComment);

module.exports = commentRouter;

// ============================================================
// routes/feed.js
// ============================================================
const feedRouter = express.Router();
const { authenticate: authF, optionalAuth: optAuthF } = require('../middleware/auth');
const fc = require('../controllers/feedController');

feedRouter.get('/global', optAuthF, fc.getGlobalFeed);
feedRouter.get('/following', authF, fc.getFollowingFeed);
feedRouter.get('/trending', optAuthF, fc.getTrendingFeed);
feedRouter.get('/tags', fc.getTrendingTags);

module.exports = feedRouter;

// ============================================================
// routes/search.js
// ============================================================
const searchRouter = express.Router();
const { optionalAuth: optAuthS } = require('../middleware/auth');
const sc = require('../controllers/searchController');

searchRouter.get('/', optAuthS, sc.search);

module.exports = searchRouter;

// ============================================================
// routes/notifications.js
// ============================================================
const notifRouter = express.Router();
const { authenticate: authN } = require('../middleware/auth');
const nc = require('../controllers/notificationController');

notifRouter.get('/', authN, nc.getNotifications);
notifRouter.get('/unread', authN, nc.getUnreadCount);
notifRouter.post('/read', authN, nc.markNotificationsRead);

module.exports = notifRouter;

// ============================================================
// routes/bookmarks.js
// ============================================================
const bookmarkRouter = express.Router();
const { authenticate: authB } = require('../middleware/auth');
const bc = require('../controllers/notificationController');

bookmarkRouter.get('/', authB, bc.getBookmarks);
bookmarkRouter.post('/:threadId', authB, bc.toggleBookmark);

module.exports = bookmarkRouter;
