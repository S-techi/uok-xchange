 const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { signup, verify, updateProfilePhoto } = require('../controllers/authController');

router.post('/signup', signup);
router.post('/verify', verify);
router.patch('/profile-photo', requireAuth, updateProfilePhoto);

module.exports = router;