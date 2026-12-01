-- Hospital Management System : Layer 4 (MySQL)
CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

CREATE TABLE IF NOT EXISTS Patients (
    PatientID      INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
    PatientName    VARCHAR(100) NOT NULL,
    Age            INT          NOT NULL,
    Gender         VARCHAR(10)  NOT NULL,
    AdmissionDate  DATE         NOT NULL,
    Ailment        VARCHAR(255) NOT NULL,
    AssignedDoctor VARCHAR(100) NOT NULL,
    CONSTRAINT chk_age CHECK (Age BETWEEN 0 AND 120)
);

-- Optional sample data
INSERT INTO Patients (PatientName, Age, Gender, AdmissionDate, Ailment, AssignedDoctor) VALUES
('Ravi Kumar',     45, 'Male',   '2026-10-05', 'Type 2 Diabetes', 'Dr. Anita Rao'),
('Priya Shetty',   29, 'Female', '2026-10-18', 'Viral Fever',     'Dr. Suresh Nayak'),
('Arjun Bhat',     62, 'Male',   '2026-11-02', 'Hypertension',    'Dr. Anita Rao'),
('Meena D''Souza', 34, 'Female', '2026-11-10', 'Migraine',        'Dr. Kavya Hegde'),
('Baby Aditi',      3, 'Female', '2026-11-20', 'Bronchitis',      'Dr. Suresh Nayak');
