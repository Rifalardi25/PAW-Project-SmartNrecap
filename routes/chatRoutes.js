const express = require('express');
const router = express.Router();
const { handleChat } = require('../controllers/chatController');
const validateChatInput = require('../middlewares/validateChatInput');

router.get('/chat', (req, res) => res.redirect('/'));
router.post('/api/chat', validateChatInput, handleChat);

module.exports = router;