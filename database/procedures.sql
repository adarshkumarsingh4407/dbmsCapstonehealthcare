USE healthcare_db;

DELIMITER //

CREATE FUNCTION get_bill_total(p_appt INT)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
  DECLARE fee DECIMAL(10,2) DEFAULT 0;
  DECLARE tests DECIMAL(10,2) DEFAULT 0;
  DECLARE meds DECIMAL(10,2) DEFAULT 0;

  SELECT d.consultation_fee INTO fee
  FROM appointment a
  JOIN doctor d ON d.doctor_id = a.doctor_id
  WHERE a.appt_id = p_appt;

  SELECT IFNULL(SUM(cost), 0) INTO tests
  FROM diagnostic_test WHERE appt_id = p_appt;

  SELECT IFNULL(SUM(m.price * pi.days), 0) INTO meds
  FROM prescription pr
  JOIN prescription_item pi ON pi.presc_id = pr.presc_id
  JOIN medicine m ON m.medicine_id = pi.medicine_id
  WHERE pr.appt_id = p_appt;

  RETURN fee + tests + meds;
END //

CREATE PROCEDURE generate_bill(IN p_appt INT)
BEGIN
  IF EXISTS (SELECT 1 FROM billing WHERE appt_id = p_appt) THEN
    UPDATE billing
    SET total_amount = get_bill_total(p_appt)
    WHERE appt_id = p_appt;
  ELSE
    INSERT INTO billing (appt_id, total_amount, bill_date)
    VALUES (p_appt, get_bill_total(p_appt), CURDATE());
  END IF;
END //

CREATE PROCEDURE patient_summary(IN p_id INT)
BEGIN
  SELECT * FROM patient WHERE patient_id = p_id;
  SELECT condition_name, diagnosis_date, notes
  FROM medical_history WHERE patient_id = p_id;
  SELECT a.appt_date, dr.name AS doctor, a.status
  FROM appointment a
  JOIN doctor dr ON dr.doctor_id = a.doctor_id
  WHERE a.patient_id = p_id
  ORDER BY a.appt_date;
END //

DELIMITER ;
