 const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { createListing, getListings, getListingById, updateListing, deleteListing } = require('../controllers/listingController');

router.get('/', getListings);
router.get('/:id', getListingById);
router.post('/', requireAuth, createListing);
router.patch('/:id', requireAuth, updateListing);
router.delete('/:id', requireAuth, deleteListing);

module.exports = router;