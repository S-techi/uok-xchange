const pool = require('../config/db');

async function createRating(req, res) {
  const { listing_id, score, comment } = req.body;
  const raterId = req.user.id;

  if (!listing_id || !score || score < 1 || score > 5) {
    return res.status(400).json({ error: 'listing_id and a score between 1-5 are required' });
  }

  try {
    const listingResult = await pool.query('SELECT owner_id FROM listings WHERE id = $1', [listing_id]);
    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    const ratedId = listingResult.rows[0].owner_id;

    if (ratedId === raterId) {
      return res.status(400).json({ error: "You can't review your own listing" });
    }

    const result = await pool.query(
      `INSERT INTO ratings (listing_id, rater_id, rated_id, score, comment)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [listing_id, raterId, ratedId, score, comment || null]
    );

    const avgResult = await pool.query(
      'SELECT AVG(score) AS avg FROM ratings WHERE rated_id = $1',
      [ratedId]
    );
    await pool.query('UPDATE users SET rating_avg = $1 WHERE id = $2', [avgResult.rows[0].avg, ratedId]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong submitting your review' });
  }
}

async function getRatingsForListing(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT ratings.*, users.name AS rater_name
       FROM ratings
       JOIN users ON ratings.rater_id = users.id
       WHERE listing_id = $1
       ORDER BY ratings.created_at DESC`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching reviews' });
  }
}

module.exports = { createRating, getRatingsForListing };