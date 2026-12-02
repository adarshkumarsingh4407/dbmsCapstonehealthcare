USE healthcare_db;

CREATE INDEX idx_patient_name ON patient(name);
CREATE INDEX idx_appt_date ON appointment(appt_date);
CREATE INDEX idx_appt_status ON appointment(status);
CREATE INDEX idx_billing_status ON billing(status);
