const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const nc = require('../controllers/notificationController');

router.get('/', authenticate, nc.getBookmarks);
router.post('/:threadId', authenticate, nc.toggleBookmark);

module.exports = router;
