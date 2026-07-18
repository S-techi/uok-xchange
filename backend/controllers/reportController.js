const pool = require('../config/db');

async function createReport(req, res) {
  const { listing_id, reason } = req.body;
  const reporterId = req.user.id;

  if (!listing_id) {
    return res.status(400).json({ error: 'listing_id is required' });
  }

  try {
    const listingCheck = await pool.query('SELECT owner_id FROM listings WHERE id = $1', [listing_id]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    if (listingCheck.rows[0].owner_id === reporterId) {
      return res.status(400).json({ error: "You can't report your own listing" });
    }

    const result = await pool.query(
      `INSERT INTO reports (listing_id, reporter_id, reason) VALUES ($1, $2, $3) RETURNING *`,
      [listing_id, reporterId, reason || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong submitting your report' });
  }
}

module.exports = { createReport };