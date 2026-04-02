const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const cc = require('../controllers/commentController');

router.get('/thread/:threadId', optionalAuth, cc.getComments);
router.post('/thread/:threadId', authenticate, cc.createComment);
router.post('/:commentId/vote', authenticate, cc.voteComment);
router.delete('/:commentId', authenticate, cc.deleteComment);

module.exports = router;
