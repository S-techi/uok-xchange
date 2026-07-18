const pool = require('../config/db');

async function getStats(req, res) {
  const campus = req.leadCampus;
  const isAdmin = req.role === 'admin';

  try {
    const activeListings = await pool.query(
      isAdmin
        ? `SELECT COUNT(*) FROM listings WHERE status = 'active'`
        : `SELECT COUNT(*) FROM listings WHERE status = 'active' AND campus = $1`,
      isAdmin ? [] : [campus]
    );

    const verifiedUsers = await pool.query(
      isAdmin
        ? `SELECT COUNT(*) FROM users WHERE verified = true`
        : `SELECT COUNT(*) FROM users WHERE verified = true AND campus = $1`,
      isAdmin ? [] : [campus]
    );

    const openReports = await pool.query(
      isAdmin
        ? `SELECT COUNT(*) FROM reports WHERE status = 'open'`
        : `SELECT COUNT(*) FROM reports r JOIN listings l ON r.listing_id = l.id WHERE r.status = 'open' AND l.campus = $1`,
      isAdmin ? [] : [campus]
    );

    res.json({
      active_listings: parseInt(activeListings.rows[0].count),
      verified_users: parseInt(verifiedUsers.rows[0].count),
      open_reports: parseInt(openReports.rows[0].count),
      scope: isAdmin ? 'All campuses' : campus
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching stats' });
  }
}

async function getReports(req, res) {
  const campus = req.leadCampus;
  const isAdmin = req.role === 'admin';

  try {
    const query = `
      SELECT r.*, l.title AS listing_title, l.campus AS listing_campus, u.name AS reporter_name
      FROM reports r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.reporter_id = u.id
      WHERE r.status = 'open' ${isAdmin ? '' : 'AND l.campus = $1'}
      ORDER BY r.created_at DESC
    `;
    const result = await pool.query(query, isAdmin ? [] : [campus]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching reports' });
  }
}

async function resolveReport(req, res) {
  const { id } = req.params;
  try {
    await pool.query(`UPDATE reports SET status = 'resolved' WHERE id = $1`, [id]);
    res.json({ message: 'Report resolved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong resolving the report' });
  }
}

async function removeListing(req, res) {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM listings WHERE id = $1', [id]);
    await pool.query(`UPDATE reports SET status = 'resolved' WHERE listing_id = $1`, [id]);
    res.json({ message: 'Listing removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong removing the listing' });
  }
}

module.exports = { getStats, getReports, resolveReport, removeListing };