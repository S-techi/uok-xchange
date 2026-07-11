const pool = require('../config/db');

async function startConversation(req, res) {
  const { listing_id } = req.body;
  const userId = req.user.id;

  if (!listing_id) {
    return res.status(400).json({ error: 'listing_id is required to start a conversation' });
  }

  try {
    const listingResult = await pool.query('SELECT owner_id FROM listings WHERE id = $1', [listing_id]);
    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    const ownerId = listingResult.rows[0].owner_id;

    if (ownerId === userId) {
      return res.status(400).json({ error: "You can't message yourself about your own listing" });
    }

    const existing = await pool.query(
      `SELECT * FROM conversations WHERE listing_id = $1
       AND ((participant_one = $2 AND participant_two = $3) OR (participant_one = $3 AND participant_two = $2))`,
      [listing_id, userId, ownerId]
    );

    if (existing.rows.length > 0) {
      return res.json(existing.rows[0]);
    }

    const result = await pool.query(
      `INSERT INTO conversations (listing_id, participant_one, participant_two)
       VALUES ($1, $2, $3) RETURNING *`,
      [listing_id, userId, ownerId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong starting the conversation' });
  }
}

async function getMyConversations(req, res) {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT c.*, l.title AS listing_title
       FROM conversations c
       LEFT JOIN listings l ON c.listing_id = l.id
       WHERE c.participant_one = $1 OR c.participant_two = $1
       ORDER BY c.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching your conversations' });
  }
}

async function getMessages(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching messages' });
  }
}

module.exports = { startConversation, getMyConversations, getMessages };