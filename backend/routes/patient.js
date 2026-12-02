const router = require('express').Router();
const db = require('../config/db');
const h = require('../utils/handler');
const { requireRole } = require('../middleware/auth');

router.use(requireRole('patient'));

router.get('/me', h(async (req, res) => {
  const pid = req.user.patient_id;
  const [p] = await db.query('SELECT * FROM patient WHERE patient_id = ?', [pid]);
  const [history] = await db.query(
    'SELECT condition_name, diagnosis_date, notes FROM medical_history WHERE patient_id = ? ORDER BY diagnosis_date DESC',
    [pid]
  );
  res.json({ profile: p[0], history });
}));

router.get('/doctors', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT d.doctor_id, d.name, d.specialization, d.consultation_fee, dp.dept_name AS department
     FROM doctor d JOIN department dp ON dp.dept_id = d.dept_id ORDER BY dp.dept_name, d.name`
  );
  res.json(r);
}));

router.get('/appointments', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT a.appt_id, dr.name AS doctor, d.dept_name AS department, a.appt_date, a.appt_time, a.status
     FROM appointment a
     JOIN doctor dr ON dr.doctor_id = a.doctor_id
     JOIN department d ON d.dept_id = dr.dept_id
     WHERE a.patient_id = ? ORDER BY a.appt_date DESC, a.appt_time`,
    [req.user.patient_id]
  );
  res.json(r);
}));

router.post('/appointments', h(async (req, res) => {
  const { doctor_id, appt_date, appt_time } = req.body;
  await db.query(
    'INSERT INTO appointment (patient_id, doctor_id, appt_date, appt_time) VALUES (?,?,?,?)',
    [req.user.patient_id, doctor_id, appt_date, appt_time]
  );
  res.json({ ok: true });
}));

router.patch('/appointments/:id/cancel', h(async (req, res) => {
  const [r] = await db.query(
    "UPDATE appointment SET status = 'Cancelled' WHERE appt_id = ? AND patient_id = ? AND status = 'Scheduled'",
    [req.params.id, req.user.patient_id]
  );
  if (!r.affectedRows) return res.status(400).json({ error: 'Ye appointment cancel nahi ho sakti' });
  res.json({ ok: true });
}));

router.get('/prescriptions', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT pr.presc_date, dr.name AS doctor, m.name AS medicine, pi.dosage, pi.days
     FROM prescription pr
     JOIN appointment a ON a.appt_id = pr.appt_id
     JOIN doctor dr ON dr.doctor_id = a.doctor_id
     JOIN prescription_item pi ON pi.presc_id = pr.presc_id
     JOIN medicine m ON m.medicine_id = pi.medicine_id
     WHERE a.patient_id = ? ORDER BY pr.presc_date DESC`,
    [req.user.patient_id]
  );
  res.json(r);
}));

router.get('/tests', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT t.test_date, t.test_name, t.result, t.cost
     FROM diagnostic_test t JOIN appointment a ON a.appt_id = t.appt_id
     WHERE a.patient_id = ? ORDER BY t.test_date DESC`,
    [req.user.patient_id]
  );
  res.json(r);
}));

router.get('/bills', h(async (req, res) => {
  const [r] = await db.query(
    `SELECT b.bill_id, b.bill_date, b.total_amount,
            IFNULL(SUM(py.amount), 0) AS paid,
            b.total_amount - IFNULL(SUM(py.amount), 0) AS balance, b.status
     FROM billing b
     JOIN appointment a ON a.appt_id = b.appt_id
     LEFT JOIN payment py ON py.bill_id = b.bill_id
     WHERE a.patient_id = ?
     GROUP BY b.bill_id, b.bill_date, b.total_amount, b.status
     ORDER BY b.bill_date DESC`,
    [req.user.patient_id]
  );
  res.json(r);
}));

// Bill ka baaki balance pay karta hai
router.post('/bills/:id/pay', h(async (req, res) => {
  const { method } = req.body;
  const [r] = await db.query(
    `SELECT b.total_amount - IFNULL(SUM(py.amount), 0) AS balance
     FROM billing b
     JOIN appointment a ON a.appt_id = b.appt_id
     LEFT JOIN payment py ON py.bill_id = b.bill_id
     WHERE b.bill_id = ? AND a.patient_id = ?
     GROUP BY b.bill_id, b.total_amount`,
    [req.params.id, req.user.patient_id]
  );
  if (!r.length) return res.status(404).json({ error: 'Bill nahi mila' });
  if (Number(r[0].balance) <= 0) return res.status(400).json({ error: 'Ye bill pehle se paid hai' });
  await db.query(
    'INSERT INTO payment (bill_id, amount, method, payment_date) VALUES (?,?,?,CURDATE())',
    [req.params.id, r[0].balance, method]
  );
  res.json({ ok: true });
}));

module.exports = router;
