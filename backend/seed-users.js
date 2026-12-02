// Ek baar chalao: npm run seed
// admin / admin123, doctor1..N / doctor123, patient1..N / patient123
require('dotenv').config();
const db = require('./config/db');
const { hashPassword } = require('./middleware/auth');

(async () => {
  await db.query(
    "INSERT IGNORE INTO app_user (username, password_hash, role) VALUES (?, ?, 'admin')",
    ['admin', hashPassword('admin123')]
  );
  const [docs] = await db.query('SELECT doctor_id FROM doctor');
  for (const d of docs) {
    await db.query(
      "INSERT IGNORE INTO app_user (username, password_hash, role, doctor_id) VALUES (?, ?, 'doctor', ?)",
      ['doctor' + d.doctor_id, hashPassword('doctor123'), d.doctor_id]
    );
  }
  const [pats] = await db.query('SELECT patient_id FROM patient');
  for (const p of pats) {
    await db.query(
      "INSERT IGNORE INTO app_user (username, password_hash, role, patient_id) VALUES (?, ?, 'patient', ?)",
      ['patient' + p.patient_id, hashPassword('patient123'), p.patient_id]
    );
  }
  console.log('Users ban gaye: admin, ' + docs.length + ' doctors, ' + pats.length + ' patients');
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
