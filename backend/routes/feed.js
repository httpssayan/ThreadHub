const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const fc = require('../controllers/feedController');

router.get('/global', optionalAuth, fc.getGlobalFeed);
router.get('/following', authenticate, fc.getFollowingFeed);
router.get('/trending', optionalAuth, fc.getTrendingFeed);
router.get('/tags', fc.getTrendingTags);

module.exports = router;
