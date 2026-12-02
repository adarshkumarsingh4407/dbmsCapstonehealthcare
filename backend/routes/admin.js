const router = require('express').Router();
const db = require('../config/db');
const h = require('../utils/handler');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('admin'));

router.get('/stats', h(async (req, res) => {
  const [r] = await db.query(`SELECT
    (SELECT COUNT(*) FROM patient) AS patients,
    (SELECT COUNT(*) FROM doctor) AS doctors,
    (SELECT COUNT(*) FROM appointment WHERE status = 'Scheduled') AS upcoming,
    (SELECT COUNT(*) FROM billing WHERE status = 'Pending') AS pending_bills,
    (SELECT IFNULL(SUM(amount), 0) FROM payment) AS revenue`);
  res.json(r[0]);
}));

// Patients: search by name ya id
router.get('/patients', h(async (req, res) => {
  const q = req.query.q || '';
  const [r] = await db.query(
    `SELECT patient_id, name, gender, dob, phone, address, blood_group
     FROM patient WHERE name LIKE ? OR patient_id = ? ORDER BY patient_id`,
    ['%' + q + '%', parseInt(q) || 0]
  );
  res.json(r);
}));

router.post('/patients', h(async (req, res) => {
  const { name, gender, dob, phone, address, blood_group } = req.body;
  await db.query(
    'INSERT INTO patient (name, gender, dob, phone, address, blood_group) VALUES (?,?,?,?,?,?)',
    [name, gender, dob, phone || null, address || null, blood_group || null]
  );
  res.json({ ok: true });
}));

router.get('/departments', h(async (req, res) => {
  const [r] = await db.query('SELECT * FROM department ORDER BY dept_name');
  res.json(r);
}));

router.get('/doctors', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT d.doctor_id, d.name, d.specialization, d.phone, d.consultation_fee, dp.dept_name AS department
     FROM doctor d JOIN department dp ON dp.dept_id = d.dept_id ORDER BY d.doctor_id`
  );
  res.json(r);
}));

router.post('/doctors', h(async (req, res) => {
  const { name, specialization, phone, consultation_fee, dept_id } = req.body;
  await db.query(
    'INSERT INTO doctor (name, specialization, phone, consultation_fee, dept_id) VALUES (?,?,?,?,?)',
    [name, specialization, phone || null, consultation_fee, dept_id]
  );
  res.json({ ok: true });
}));

router.get('/appointments', h(async (req, res) => {
  const status = req.query.status || '';
  const [r] = await db.query(
    `SELECT a.appt_id, p.name AS patient, dr.name AS doctor, d.dept_name AS department,
            a.appt_date, a.appt_time, a.status
     FROM appointment a
     JOIN patient p ON p.patient_id = a.patient_id
     JOIN doctor dr ON dr.doctor_id = a.doctor_id
     JOIN department d ON d.dept_id = dr.dept_id
     WHERE (? = '' OR a.status = ?)
     ORDER BY a.appt_date DESC, a.appt_time`,
    [status, status]
  );
  res.json(r);
}));

router.post('/appointments', h(async (req, res) => {
  const { patient_id, doctor_id, appt_date, appt_time } = req.body;
  await db.query(
    'INSERT INTO appointment (patient_id, doctor_id, appt_date, appt_time) VALUES (?,?,?,?)',
    [patient_id, doctor_id, appt_date, appt_time]
  );
  res.json({ ok: true });
}));

router.patch('/appointments/:id', h(async (req, res) => {
  const { status } = req.body;
  if (!['Scheduled', 'Completed', 'Cancelled'].includes(status))
    return res.status(400).json({ error: 'Galat status' });
  await db.query('UPDATE appointment SET status = ? WHERE appt_id = ?', [status, req.params.id]);
  res.json({ ok: true });
}));

router.get('/billing', h(async (req, res) => {
  const [r] = await db.query('SELECT * FROM billing_status ORDER BY bill_id DESC');
  res.json(r);
}));

// Stored procedure se bill banta hai
router.post('/billing/:apptId', h(async (req, res) => {
  await db.query('CALL generate_bill(?)', [req.params.apptId]);
  res.json({ ok: true });
}));

router.post('/payments', h(async (req, res) => {
  const { bill_id, amount, method } = req.body;
  await db.query(
    'INSERT INTO payment (bill_id, amount, method, payment_date) VALUES (?,?,?,CURDATE())',
    [bill_id, amount, method]
  );
  res.json({ ok: true });
}));

router.get('/reports/departments', h(async (req, res) => {
  const [r] = await db.query('SELECT * FROM dept_report');
  res.json(r);
}));

router.get('/reports/upcoming', h(async (req, res) => {
  const [r] = await db.query('SELECT * FROM upcoming_appointments');
  res.json(r);
}));

module.exports = router;
