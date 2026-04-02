const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const nc = require('../controllers/notificationController');

router.get('/', authenticate, nc.getNotifications);
router.get('/unread', authenticate, nc.getUnreadCount);
router.post('/read', authenticate, nc.markNotificationsRead);

module.exports = router;
