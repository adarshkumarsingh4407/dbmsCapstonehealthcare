USE healthcare_db;

INSERT INTO department (dept_name) VALUES
('Cardiology'), ('Neurology'), ('Orthopedics'), ('Pediatrics'), ('Dermatology');

INSERT INTO doctor (name, specialization, phone, consultation_fee, dept_id) VALUES
('Dr. Ahmed Khan', 'Cardiologist', '03001110001', 1500, 1),
('Dr. Sara Malik', 'Neurologist', '03001110002', 1800, 2),
('Dr. Bilal Hussain', 'Orthopedic Surgeon', '03001110003', 1600, 3),
('Dr. Ayesha Noor', 'Pediatrician', '03001110004', 1000, 4),
('Dr. Hamza Ali', 'Dermatologist', '03001110005', 1200, 5),
('Dr. Fatima Raza', 'Cardiologist', '03001110006', 1400, 1);

INSERT INTO patient (name, gender, dob, phone, address, blood_group) VALUES
('Usman Tariq', 'Male', '1985-03-12', '03211230001', 'Lahore', 'B+'),
('Zainab Shah', 'Female', '1992-07-25', '03211230002', 'Karachi', 'O+'),
('Hassan Raza', 'Male', '1978-11-02', '03211230003', 'Islamabad', 'A+'),
('Maryam Iqbal', 'Female', '2015-05-18', '03211230004', 'Lahore', 'AB+'),
('Ali Waqar', 'Male', '2000-01-30', '03211230005', 'Multan', 'O-'),
('Nida Farooq', 'Female', '1995-09-09', '03211230006', 'Faisalabad', 'B-'),
('Kamran Butt', 'Male', '1969-12-15', '03211230007', 'Rawalpindi', 'A-'),
('Sana Javed', 'Female', '1988-04-21', '03211230008', 'Lahore', 'O+');

INSERT INTO appointment (patient_id, doctor_id, appt_date, appt_time, status) VALUES
(1, 1, '2026-11-20', '10:00:00', 'Completed'),
(2, 2, '2026-11-21', '11:00:00', 'Completed'),
(3, 3, '2026-11-22', '09:30:00', 'Completed'),
(4, 4, '2026-11-25', '10:30:00', 'Completed'),
(5, 5, '2026-11-26', '12:00:00', 'Completed'),
(6, 5, '2026-11-28', '14:00:00', 'Cancelled'),
(7, 2, '2026-12-05', '11:00:00', 'Scheduled'),
(8, 3, '2026-12-06', '10:00:00', 'Scheduled'),
(1, 6, '2026-12-07', '15:00:00', 'Scheduled'),
(2, 1, '2026-12-08', '10:00:00', 'Scheduled');

INSERT INTO medical_history (patient_id, condition_name, diagnosis_date, notes) VALUES
(1, 'Hypertension', '2022-05-10', 'Daily medication'),
(2, 'Migraine', '2023-02-14', 'Triggered by stress'),
(3, 'Knee Arthritis', '2021-08-03', 'Physiotherapy advised'),
(7, 'Diabetes Type 2', '2019-06-20', 'Diet control'),
(5, 'Eczema', '2024-01-11', 'Seasonal');

INSERT INTO diagnostic_test (appt_id, test_name, test_date, result, cost) VALUES
(1, 'ECG', '2026-11-20', 'Normal rhythm', 800),
(1, 'Blood Test', '2026-11-20', 'Cholesterol slightly high', 500),
(2, 'MRI Brain', '2026-11-21', 'No abnormality', 2500),
(3, 'X-Ray Knee', '2026-11-22', 'Mild joint wear', 600);

INSERT INTO medicine (name, price) VALUES
('Paracetamol', 50), ('Amlodipine', 120), ('Ibuprofen', 80),
('Cetirizine', 60), ('Aspirin', 40), ('Amoxicillin', 150);

INSERT INTO prescription (appt_id, presc_date) VALUES
(1, '2026-11-20'), (3, '2026-11-22'), (4, '2026-11-25'), (5, '2026-11-26');

INSERT INTO prescription_item (presc_id, medicine_id, dosage, days) VALUES
(1, 2, '1 tablet daily', 30),
(1, 5, '1 tablet daily', 30),
(2, 3, '1 tablet twice daily', 7),
(3, 6, '5ml thrice daily', 5),
(3, 1, '5ml when fever', 5),
(4, 4, '1 tablet at night', 10);

INSERT INTO billing (appt_id, total_amount, bill_date, status) VALUES
(1, 2800, '2026-11-20', 'Paid'),
(2, 4300, '2026-11-21', 'Paid'),
(3, 2200, '2026-11-22', 'Pending'),
(4, 1100, '2026-11-25', 'Paid'),
(5, 1200, '2026-11-26', 'Pending');

INSERT INTO payment (bill_id, amount, method, payment_date) VALUES
(1, 2800, 'Card', '2026-11-20'),
(2, 4300, 'Cash', '2026-11-21'),
(4, 1100, 'Online', '2026-11-25');
