const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { createListing, getListings, getListingById } = require('../controllers/listingController');

router.get('/', getListings);                    // anyone can browse — no login needed
router.get('/:id', getListingById);               // anyone can view one listing
router.post('/', requireAuth, createListing);      // must be logged in to post

module.exports = router;