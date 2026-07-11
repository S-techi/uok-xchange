const jwt = require('jsonwebtoken');
const pool = require('../config/db');

function setupChatSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token provided'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Comrade connected: ${socket.user.id}`);

    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('send_message', async ({ conversation_id, text }) => {
      try {
        const result = await pool.query(
          `INSERT INTO messages (conversation_id, sender_id, text)
           VALUES ($1, $2, $3) RETURNING *`,
          [conversation_id, socket.user.id, text]
        );
        const message = result.rows[0];
        io.to(conversation_id).emit('receive_message', message);
      } catch (err) {
        console.error(err);
        socket.emit('error_message', { error: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Comrade disconnected: ${socket.user.id}`);
    });
  });
}

module.exports = setupChatSocket;