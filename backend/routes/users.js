const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const uc = require('../controllers/userController');
const tc = require('../controllers/threadController');

router.get('/suggestions', authenticate, uc.getSuggestedUsers);
router.get('/:username', optionalAuth, uc.getProfile);
router.put('/me', authenticate, uc.updateProfile);
router.post('/:username/follow', authenticate, uc.followUser);
router.get('/:username/followers', uc.getFollowers);
router.get('/:username/following', uc.getFollowing);
router.get('/:username/threads', optionalAuth, tc.getUserThreads);

module.exports = router;
