const router = require('express').Router();
const db = require('../config/db');
const h = require('../utils/handler');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('doctor'));

// Sirf apni appointment par kaam kar sakta hai
async function own(req, id) {
  const [r] = await db.query(
    'SELECT patient_id FROM appointment WHERE appt_id = ? AND doctor_id = ?',
    [id, req.user.doctor_id]
  );
  if (!r.length) throw { status: 403, message: 'Ye appointment aapki nahi hai' };
  return r[0].patient_id;
}

router.get('/appointments', h(async (req, res) => {
  const status = req.query.status || '';
  const [r] = await db.query(
    `SELECT a.appt_id, a.patient_id, p.name AS patient, a.appt_date, a.appt_time, a.status
     FROM appointment a JOIN patient p ON p.patient_id = a.patient_id
     WHERE a.doctor_id = ? AND (? = '' OR a.status = ?)
     ORDER BY a.appt_date DESC, a.appt_time`,
    [req.user.doctor_id, status, status]
  );
  res.json(r);
}));

router.get('/patients', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT p.patient_id, p.name, p.gender, p.dob, p.phone, p.blood_group,
            COUNT(a.appt_id) AS visits
     FROM patient p JOIN appointment a ON a.patient_id = p.patient_id
     WHERE a.doctor_id = ?
     GROUP BY p.patient_id, p.name, p.gender, p.dob, p.phone, p.blood_group`,
    [req.user.doctor_id]
  );
  res.json(r);
}));

router.get('/medicines', h(async (req, res) => {
  const [r] = await db.query('SELECT medicine_id, name, price FROM medicine ORDER BY name');
  res.json(r);
}));

// Consultation screen ka data: history, tests, prescription
router.get('/appointments/:id/details', h(async (req, res) => {
  const pid = await own(req, req.params.id);
  const [history] = await db.query(
    'SELECT condition_name, diagnosis_date, notes FROM medical_history WHERE patient_id = ? ORDER BY diagnosis_date DESC',
    [pid]
  );
  const [tests] = await db.query(
    'SELECT test_name, test_date, result, cost FROM diagnostic_test WHERE appt_id = ?',
    [req.params.id]
  );
  const [prescription] = await db.query(
    `SELECT m.name AS medicine, pi.dosage, pi.days
     FROM prescription pr
     JOIN prescription_item pi ON pi.presc_id = pr.presc_id
     JOIN medicine m ON m.medicine_id = pi.medicine_id
     WHERE pr.appt_id = ?`,
    [req.params.id]
  );
  res.json({ history, tests, prescription });
}));

router.post('/appointments/:id/tests', h(async (req, res) => {
  await own(req, req.params.id);
  const { test_name, result, cost } = req.body;
  await db.query(
    'INSERT INTO diagnostic_test (appt_id, test_name, test_date, result, cost) VALUES (?,?,CURDATE(),?,?)',
    [req.params.id, test_name, result || null, cost || 0]
  );
  res.json({ ok: true });
}));

router.post('/appointments/:id/prescription', h(async (req, res) => {
  await own(req, req.params.id);
  const { medicine_id, dosage, days } = req.body;
  const [p] = await db.query('SELECT presc_id FROM prescription WHERE appt_id = ?', [req.params.id]);
  let pid;
  if (p.length) pid = p[0].presc_id;
  else pid = (await db.query('INSERT INTO prescription (appt_id, presc_date) VALUES (?, CURDATE())', [req.params.id]))[0].insertId;
  await db.query(
    `INSERT INTO prescription_item (presc_id, medicine_id, dosage, days) VALUES (?,?,?,?)
     ON DUPLICATE KEY UPDATE dosage = VALUES(dosage), days = VALUES(days)`,
    [pid, medicine_id, dosage, days]
  );
  res.json({ ok: true });
}));

router.post('/appointments/:id/history', h(async (req, res) => {
  const pid = await own(req, req.params.id);
  const { condition_name, notes } = req.body;
  await db.query(
    'INSERT INTO medical_history (patient_id, condition_name, diagnosis_date, notes) VALUES (?,?,CURDATE(),?)',
    [pid, condition_name, notes || null]
  );
  res.json({ ok: true });
}));

// Complete karte hi bill automatic ban jata hai
router.patch('/appointments/:id/complete', h(async (req, res) => {
  await own(req, req.params.id);
  await db.query("UPDATE appointment SET status = 'Completed' WHERE appt_id = ?", [req.params.id]);
  await db.query('CALL generate_bill(?)', [req.params.id]);
  res.json({ ok: true });
}));

module.exports = router;
