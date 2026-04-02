const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const tc = require('../controllers/threadController');
const { body } = require('express-validator');

router.post('/', authenticate, [
  body('title').trim().isLength({ min: 1, max: 150 }),
  body('segments').isArray({ min: 1 }),
  body('segments.*.content').trim().isLength({ min: 1, max: 1000 }),
], tc.createThread);

router.get('/:id', optionalAuth, tc.getThread);
router.put('/:id', authenticate, tc.updateThread);
router.delete('/:id', authenticate, tc.deleteThread);
router.post('/:id/like', authenticate, tc.likeThread);
router.post('/:id/share', optionalAuth, tc.shareThread);

module.exports = router;
