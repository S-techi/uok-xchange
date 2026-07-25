 const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const { sendVerificationEmail } = require('../utils/mailer');

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function signup(req, res) {
  const { name, university_email, reg_number, campus, phone_number } = req.body;

  if (!name || !university_email || !campus || !phone_number) {
    return res.status(400).json({ error: 'name, university_email, campus, and phone_number are required' });
  }
  if (!university_email.endsWith('@students.kabianga.ac.ke')) {
    return res.status(400).json({ error: 'Must use your official university email' });
  }

  const code = generateCode();

  try {
    const existing = await pool.query('SELECT id FROM users WHERE university_email = $1', [university_email]);

    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE users SET verification_code = $1, name = $2, reg_number = $3, campus = $4, phone_number = $5
         WHERE university_email = $6`,
        [code, name, reg_number, campus, phone_number, university_email]
      );
    } else {
      await pool.query(
        `INSERT INTO users (name, university_email, reg_number, campus, verification_code, phone_number)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [name, university_email, reg_number, campus, code, phone_number]
      );
    }

    console.log(`Verification code for ${university_email}: ${code}`);

    // Respond immediately — don't make the user wait for the email to send
    res.status(201).json({
      message: 'Verification code sent to your email.'
    });

    // Send the email in the background, after the response has already gone out
    sendVerificationEmail(university_email, code).catch((emailErr) => {
      console.error('Email sending failed:', emailErr.message);
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Something went wrong during signup' });
    }
  }
}

async function login(req, res) {
  const { university_email } = req.body;

  if (!university_email) {
    return res.status(400).json({ error: 'university_email is required' });
  }

  try {
    const result = await pool.query('SELECT id FROM users WHERE university_email = $1', [university_email]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No account found with that email. Please sign up first.' });
    }

    const code = generateCode();
    await pool.query('UPDATE users SET verification_code = $1 WHERE university_email = $2', [code, university_email]);

    console.log(`Login code for ${university_email}: ${code}`);

    res.json({
      message: 'Verification code sent to your email.'
    });

    sendVerificationEmail(university_email, code).catch((emailErr) => {
      console.error('Email sending failed:', emailErr.message);
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Something went wrong logging in' });
    }
  }
}

async function verify(req, res) {
  const { university_email, code } = req.body;

  if (!university_email || !code) {
    return res.status(400).json({ error: 'university_email and code are required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, verification_code, campus FROM users WHERE university_email = $1',
      [university_email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No account found for that email' });
    }

    const user = result.rows[0];
    if (user.verification_code !== code) {
      return res.status(401).json({ error: 'Incorrect code' });
    }

    await pool.query('UPDATE users SET verified = true WHERE id = $1', [user.id]);

    const token = jwt.sign({ id: user.id, campus: user.campus }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({ message: 'Verified successfully', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong during verification' });
  }
}

async function updateProfilePhoto(req, res) {
  const { profile_photo_url } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      'UPDATE users SET profile_photo_url = $1 WHERE id = $2 RETURNING id, name, profile_photo_url',
      [profile_photo_url, userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating your profile photo' });
  }
}

async function updatePhone(req, res) {
  const { phone_number } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      'UPDATE users SET phone_number = $1 WHERE id = $2 RETURNING id, name, phone_number',
      [phone_number, userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating your phone number' });
  }
}

async function getMe(req, res) {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      'SELECT id, name, university_email, campus, profile_photo_url, phone_number, rating_avg, role FROM users WHERE id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching your profile' });
  }
}

module.exports = { signup, login, verify, updateProfilePhoto, updatePhone, getMe };