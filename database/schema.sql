CREATE DATABASE IF NOT EXISTS healthcare_db;
USE healthcare_db;

CREATE TABLE department (
  dept_id INT AUTO_INCREMENT PRIMARY KEY,
  dept_name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE doctor (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  specialization VARCHAR(80) NOT NULL,
  phone VARCHAR(15) UNIQUE,
  consultation_fee DECIMAL(8,2) NOT NULL CHECK (consultation_fee >= 0),
  dept_id INT NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES department(dept_id)
);

CREATE TABLE patient (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  gender ENUM('Male','Female','Other') NOT NULL,
  dob DATE NOT NULL,
  phone VARCHAR(15) UNIQUE,
  address VARCHAR(200),
  blood_group VARCHAR(3)
);

CREATE TABLE appointment (
  appt_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appt_date DATE NOT NULL,
  appt_time TIME NOT NULL,
  status ENUM('Scheduled','Completed','Cancelled') DEFAULT 'Scheduled',
  FOREIGN KEY (patient_id) REFERENCES patient(patient_id),
  FOREIGN KEY (doctor_id) REFERENCES doctor(doctor_id),
  UNIQUE (doctor_id, appt_date, appt_time)
);

CREATE TABLE medical_history (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  condition_name VARCHAR(100) NOT NULL,
  diagnosis_date DATE,
  notes TEXT,
  FOREIGN KEY (patient_id) REFERENCES patient(patient_id) ON DELETE CASCADE
);

CREATE TABLE diagnostic_test (
  test_id INT AUTO_INCREMENT PRIMARY KEY,
  appt_id INT NOT NULL,
  test_name VARCHAR(100) NOT NULL,
  test_date DATE NOT NULL,
  result TEXT,
  cost DECIMAL(8,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (appt_id) REFERENCES appointment(appt_id)
);

CREATE TABLE medicine (
  medicine_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  price DECIMAL(8,2) NOT NULL
);

CREATE TABLE prescription (
  presc_id INT AUTO_INCREMENT PRIMARY KEY,
  appt_id INT NOT NULL,
  presc_date DATE NOT NULL,
  FOREIGN KEY (appt_id) REFERENCES appointment(appt_id)
);

CREATE TABLE prescription_item (
  presc_id INT,
  medicine_id INT,
  dosage VARCHAR(50) NOT NULL,
  days INT NOT NULL,
  PRIMARY KEY (presc_id, medicine_id),
  FOREIGN KEY (presc_id) REFERENCES prescription(presc_id) ON DELETE CASCADE,
  FOREIGN KEY (medicine_id) REFERENCES medicine(medicine_id)
);

CREATE TABLE billing (
  bill_id INT AUTO_INCREMENT PRIMARY KEY,
  appt_id INT NOT NULL UNIQUE,
  total_amount DECIMAL(10,2) NOT NULL,
  bill_date DATE NOT NULL,
  status ENUM('Pending','Paid') DEFAULT 'Pending',
  FOREIGN KEY (appt_id) REFERENCES appointment(appt_id)
);

CREATE TABLE payment (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('Cash','Card','Online') NOT NULL,
  payment_date DATE NOT NULL,
  FOREIGN KEY (bill_id) REFERENCES billing(bill_id)
);
