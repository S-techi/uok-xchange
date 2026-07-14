const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { createRating, getRatingsForListing } = require('../controllers/ratingController');

router.post('/', requireAuth, createRating);
router.get('/listing/:id', getRatingsForListing);

module.exports = router;