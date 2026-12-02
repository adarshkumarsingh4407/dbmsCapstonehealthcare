USE healthcare_db;

DELIMITER //

CREATE TRIGGER before_appointment_insert
BEFORE INSERT ON appointment
FOR EACH ROW
BEGIN
  IF NEW.appt_date < CURDATE() AND NEW.status = 'Scheduled' THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Purani date par appointment nahi ho sakti';
  END IF;

  IF EXISTS (SELECT 1 FROM appointment
             WHERE patient_id = NEW.patient_id
               AND appt_date = NEW.appt_date
               AND appt_time = NEW.appt_time
               AND status = 'Scheduled') THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Patient ki is waqt par pehle se appointment hai';
  END IF;
END //

CREATE TRIGGER before_payment_insert
BEFORE INSERT ON payment
FOR EACH ROW
BEGIN
  DECLARE total DECIMAL(10,2);
  DECLARE paid DECIMAL(10,2);

  SELECT total_amount INTO total FROM billing WHERE bill_id = NEW.bill_id;
  SELECT IFNULL(SUM(amount), 0) INTO paid FROM payment WHERE bill_id = NEW.bill_id;

  IF paid + NEW.amount > total THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Payment bill ke total se zyada hai';
  END IF;
END //

CREATE TRIGGER after_payment_insert
AFTER INSERT ON payment
FOR EACH ROW
BEGIN
  UPDATE billing b
  SET b.status = 'Paid'
  WHERE b.bill_id = NEW.bill_id
    AND (SELECT SUM(amount) FROM payment WHERE bill_id = NEW.bill_id) >= b.total_amount;
END //

DELIMITER ;
