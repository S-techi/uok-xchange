const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { startConversation, getMyConversations, getMessages } = require('../controllers/chatController');

router.post('/conversations', requireAuth, startConversation);
router.get('/conversations', requireAuth, getMyConversations);
router.get('/conversations/:id/messages', requireAuth, getMessages);

module.exports = router;