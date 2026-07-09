const pool = require('../config/db');

async function createListing(req, res) {
  const { title, description, category, wants_in_return, photo_url } = req.body;
  const owner_id = req.user.id;
  const campus = req.user.campus; // locked from the logged-in user, never from the request body

  if (!title || !category) {
    return res.status(400).json({ error: 'title and category are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO listings (owner_id, title, description, category, campus, wants_in_return, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [owner_id, title, description, category, campus, wants_in_return, photo_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong creating the listing' });
  }
}

async function getListings(req, res) {
  const { campus, category } = req.query;
  let query = 'SELECT * FROM listings WHERE status = $1';
  const params = ['active'];

  if (campus) {
    params.push(campus);
    query += ` AND campus = $${params.length}`;
  }
  if (category) {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }
  query += ' ORDER BY created_at DESC';

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching listings' });
  }
}

async function getListingById(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM listings WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching the listing' });
  }
}

module.exports = { createListing, getListings, getListingById };