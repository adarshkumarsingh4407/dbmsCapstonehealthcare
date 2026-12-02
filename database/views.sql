USE healthcare_db;

CREATE VIEW dept_report AS
SELECT d.dept_name,
       COUNT(DISTINCT dr.doctor_id) AS total_doctors,
       COUNT(a.appt_id) AS total_appointments,
       COUNT(DISTINCT a.patient_id) AS total_patients,
       IFNULL(SUM(CASE WHEN b.status = 'Paid' THEN b.total_amount END), 0) AS revenue_collected
FROM department d
LEFT JOIN doctor dr ON dr.dept_id = d.dept_id
LEFT JOIN appointment a ON a.doctor_id = dr.doctor_id
LEFT JOIN billing b ON b.appt_id = a.appt_id
GROUP BY d.dept_id, d.dept_name;

CREATE VIEW upcoming_appointments AS
SELECT a.appt_id, p.name AS patient, dr.name AS doctor,
       a.appt_date, a.appt_time
FROM appointment a
JOIN patient p ON p.patient_id = a.patient_id
JOIN doctor dr ON dr.doctor_id = a.doctor_id
WHERE a.status = 'Scheduled' AND a.appt_date >= CURDATE()
ORDER BY a.appt_date, a.appt_time;

CREATE VIEW billing_status AS
SELECT b.bill_id, p.name AS patient, b.total_amount,
       IFNULL(SUM(py.amount), 0) AS paid_amount,
       b.total_amount - IFNULL(SUM(py.amount), 0) AS balance,
       b.status
FROM billing b
JOIN appointment a ON a.appt_id = b.appt_id
JOIN patient p ON p.patient_id = a.patient_id
LEFT JOIN payment py ON py.bill_id = b.bill_id
GROUP BY b.bill_id, p.name, b.total_amount, b.status;
