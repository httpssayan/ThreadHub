const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const sc = require('../controllers/searchController');

router.get('/', optionalAuth, sc.search);

module.exports = router;
