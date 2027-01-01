const express  = require('express');
const router   = express.Router();       // Router = a mini Express app for grouping routes
const bcrypt   = require('bcryptjs');    // For hashing passwords
const jwt      = require('jsonwebtoken');
const db       = require('../db');       // Our database connection
require('dotenv').config();

// ─────────────────────────────────────────────
// ROUTE 1: POST /api/auth/register
// Called when a new user signs up
// ─────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    console.log('📩 Register request received');
    
    const { name, email, password } = req.body;
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2 || cleanName.length > 100) {
  return res.status(400).json({
    message: 'Name must be between 2 and 100 characters.'
  });
}
    if (cleanEmail.length > 255) {
  return res.status(400).json({
    message: 'Email address is too long.'
  });
}
    if (
       typeof name !== 'string' ||
       typeof email !== 'string' ||
       typeof password !== 'string'
  ) {
  return res.status(400).json({
    message: 'Invalid input.'
  });
}

if (name.trim().length < 2 || name.trim().length > 100) {
  return res.status(400).json({
    message: 'Name must be between 2 and 100 characters.'
  });
}

if (
  password.length < 8 ||
  Buffer.byteLength(password, 'utf8') > 72
) {
  return res.status(400).json({
    message: 'Password must be at least 8 characters and no more than 72 bytes.'
  });
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
  return res.status(400).json({
    message: 'Please enter a valid email address.'
  });
}

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    console.log('🔍 Checking if email exists...');
    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    console.log('🔒 Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log('💾 Inserting user into database...');
    const [result] = await db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [cleanName, cleanEmail, hashedPassword]
    );

    console.log('🎟️ Creating token...');
const token = jwt.sign(
  { id: result.insertId, email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

    console.log('✅ Registration successful!');
    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: { id: result.insertId, name: cleanName, email: cleanEmail }
    });

  } catch (error) {
    console.error('❌ Register error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});
// ─────────────────────────────────────────────
// ROUTE 2: POST /api/auth/login
// Called when user logs in
// ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
    return res.status(400).json({
    message: 'Invalid input.'
  });
}

if (!email.trim() || !password) {
  return res.status(400).json({
    message: 'Email and password are required.'
  });
}

if (Buffer.byteLength(password, 'utf8') > 72) {
  return res.status(400).json({
    message: 'Password is too long.'
  });
}

const cleanEmail = email.trim().toLowerCase();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
  return res.status(400).json({
    message: 'Please enter a valid email address.'
  });
}

if (cleanEmail.length > 255) {
  return res.status(400).json({
    message: 'Email address is too long.'
  });
}

    // Find user by email
    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [cleanEmail]
    );

    // If no user found with that email
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = users[0];

    // Compare the password they typed with the hashed version in the DB
    // bcrypt.compare() does this safely
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Create a new token for this session
const token = jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email, currency: user.currency }
    });

  } catch (error) {
  console.error('Login error:', error);
  res.status(500).json({
    message: 'Server error. Please try again.'
  });
}
});

module.exports = router;
