 const pool = require('../config/db');

async function createListing(req, res) {
  const { title, description, category, wants_in_return, photos, listing_type, price } = req.body;
  const owner_id = req.user.id;
  const campus = req.user.campus;
  const type = listing_type === 'sale' ? 'sale' : 'barter';

  if (!title || !category) {
    return res.status(400).json({ error: 'title and category are required' });
  }
  if (type === 'barter' && !wants_in_return) {
    return res.status(400).json({ error: 'wants_in_return is required for a swap listing' });
  }
  if (type === 'sale' && (price === undefined || price === null || price === '')) {
    return res.status(400).json({ error: 'price is required for a sale listing' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO listings (owner_id, title, description, category, campus, wants_in_return, photos, listing_type, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        owner_id,
        title,
        description || null,
        category,
        campus,
        type === 'barter' ? wants_in_return : null,
        photos || [],
        type,
        type === 'sale' ? price : null
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong creating the listing' });
  }
}

async function getListings(req, res) {
  const { campus, category, listing_type } = req.query;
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
  if (listing_type) {
    params.push(listing_type);
    query += ` AND listing_type = $${params.length}`;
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
    const result = await pool.query(
      `SELECT listings.*, users.name AS owner_name, users.phone_number AS owner_phone
       FROM listings
       JOIN users ON listings.owner_id = users.id
       WHERE listings.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching the listing' });
  }
}

async function updateListing(req, res) {
  const { id } = req.params;
  const { title, description, category, wants_in_return, photos, listing_type, price } = req.body;
  const userId = req.user.id;
  const type = listing_type === 'sale' ? 'sale' : 'barter';

  if (!title || !category) {
    return res.status(400).json({ error: 'title and category are required' });
  }
  if (type === 'barter' && !wants_in_return) {
    return res.status(400).json({ error: 'wants_in_return is required for a swap listing' });
  }
  if (type === 'sale' && (price === undefined || price === null || price === '')) {
    return res.status(400).json({ error: 'price is required for a sale listing' });
  }

  try {
    const existing = await pool.query('SELECT owner_id FROM listings WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    if (existing.rows[0].owner_id !== userId) {
      return res.status(403).json({ error: 'You can only edit your own listings' });
    }

    const result = await pool.query(
      `UPDATE listings SET title = $1, description = $2, category = $3, wants_in_return = $4,
       photos = $5, listing_type = $6, price = $7
       WHERE id = $8 RETURNING *`,
      [
        title,
        description || null,
        category,
        type === 'barter' ? wants_in_return : null,
        photos || [],
        type,
        type === 'sale' ? price : null,
        id
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating the listing' });
  }
}

async function deleteListing(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const existing = await pool.query('SELECT owner_id FROM listings WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    if (existing.rows[0].owner_id !== userId) {
      return res.status(403).json({ error: 'You can only delete your own listings' });
    }

    await pool.query('DELETE FROM listings WHERE id = $1', [id]);
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong deleting the listing' });
  }
}

module.exports = { createListing, getListings, getListingById, updateListing, deleteListing };