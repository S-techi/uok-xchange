const pool = require('../config/db');

async function requireCampusLead(req, res, next) {
  try {
    const result = await pool.query('SELECT role, campus FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { role, campus } = result.rows[0];
    if (role !== 'campus_lead' && role !== 'admin') {
      return res.status(403).json({ error: 'Campus lead access required' });
    }
    req.role = role;
    req.leadCampus = campus;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong checking permissions' });
  }
}

module.exports = requireCampusLead;