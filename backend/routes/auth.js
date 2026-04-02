// routes/auth.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { signup, login, getMe, refreshToken } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/signup', [
  body('username').trim().isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_]+$/),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
], signup);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
], login);

router.get('/me', authenticate, getMe);
router.post('/refresh', authenticate, refreshToken);

module.exports = router;
