const router = require('express').Router();
const db = require('../config/db');
const h = require('../utils/handler');
const { hashPassword, verifyPassword, createSession, destroySession, requireRole } = require('../middleware/auth');

router.post('/login', h(async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await db.query('SELECT * FROM app_user WHERE username = ?', [username]);
  if (!rows.length || !verifyPassword(password || '', rows[0].password_hash))
    return res.status(401).json({ error: 'Username ya password galat hai' });

  const u = rows[0];
  let name = 'Admin';
  if (u.role === 'doctor')
    name = (await db.query('SELECT name FROM doctor WHERE doctor_id = ?', [u.doctor_id]))[0][0].name;
  if (u.role === 'patient')
    name = (await db.query('SELECT name FROM patient WHERE patient_id = ?', [u.patient_id]))[0][0].name;

  const user = { username: u.username, role: u.role, doctor_id: u.doctor_id, patient_id: u.patient_id, name };
  res.json({ token: createSession(user), user });
}));

// Naya patient account
router.post('/register', h(async (req, res) => {
  const { name, gender, dob, phone, address, blood_group, username, password } = req.body;
  if (!name || !gender || !dob || !username || !password || password.length < 6)
    return res.status(400).json({ error: 'Naam, gender, DOB, username aur 6+ character ka password zaroori hai' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [p] = await conn.query(
      'INSERT INTO patient (name, gender, dob, phone, address, blood_group) VALUES (?,?,?,?,?,?)',
      [name, gender, dob, phone || null, address || null, blood_group || null]
    );
    await conn.query(
      "INSERT INTO app_user (username, password_hash, role, patient_id) VALUES (?, ?, 'patient', ?)",
      [username, hashPassword(password), p.insertId]
    );
    await conn.commit();
    res.json({ message: 'Account ban gaya, ab login karo' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}));

router.post('/logout', requireRole(), (req, res) => {
  destroySession(req.token);
  res.json({ ok: true });
});

module.exports = router;
