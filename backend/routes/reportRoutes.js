const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { createReport } = require('../controllers/reportController');

router.post('/', requireAuth, createReport);

module.exports = router;