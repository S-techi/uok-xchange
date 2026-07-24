 const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { signup, login, verify, updateProfilePhoto, updatePhone, getMe } = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login', login);
router.post('/verify', verify);
router.patch('/profile-photo', requireAuth, updateProfilePhoto);
router.patch('/phone', requireAuth, updatePhone);
router.get('/me', requireAuth, getMe);

module.exports = router;