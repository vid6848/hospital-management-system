
USE hospital_db;

-- Table: department
CREATE TABLE IF NOT EXISTS department (
    DeptID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Location VARCHAR(200) NOT NULL,
    Head VARCHAR(100) NOT NULL
);

-- Table: doctor
CREATE TABLE IF NOT EXISTS doctor (
    DoctorID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Specialization VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    DeptID INT,
    Password VARCHAR(255) NOT NULL,
    FOREIGN KEY (DeptID) REFERENCES department(DeptID)
);

-- Table: equipment
CREATE TABLE IF NOT EXISTS equipment (
    EquipID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    PurchaseDate DATE NOT NULL,
    Eq_Condition VARCHAR(50) NOT NULL,
    DeptID INT,
    FOREIGN KEY (DeptID) REFERENCES department(DeptID)
);

-- Table: restock_alert
CREATE TABLE IF NOT EXISTS restock_alert (
    AlertID INT PRIMARY KEY,
    Item VARCHAR(100) NOT NULL,
    Threshold INT NOT NULL,
    Date DATE NOT NULL,
    EquipID INT,
    FOREIGN KEY (EquipID) REFERENCES equipment(EquipID)
);

-- Table: staff
CREATE TABLE IF NOT EXISTS staff (
    StaffID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(20) NOT NULL,
    Role VARCHAR(50) NOT NULL,
    DoctorID INT,
    Password VARCHAR(255) NOT NULL,
    FOREIGN KEY (DoctorID) REFERENCES doctor(DoctorID)
);

-- Table: reception
CREATE TABLE IF NOT EXISTS reception (
    ReceptionID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    Shift VARCHAR(20) NOT NULL
);

-- Table: room
CREATE TABLE IF NOT EXISTS room (
    RoomID INT PRIMARY KEY,
    Type VARCHAR(50) NOT NULL,
    Capacity INT NOT NULL,
    Status VARCHAR(20) NOT NULL
);

-- Table: patient
CREATE TABLE IF NOT EXISTS patient (
    PatientID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Age INT NOT NULL,
    Gender VARCHAR(10) NOT NULL,
    RoomID INT,
    Password VARCHAR(255) NOT NULL,
    FOREIGN KEY (RoomID) REFERENCES room(RoomID)
);

-- Table: billing
CREATE TABLE IF NOT EXISTS billing (
    BillID INT PRIMARY KEY,
    Amount DECIMAL(10,2) NOT NULL,
    Date DATE NOT NULL,
    Status VARCHAR(20) NOT NULL,
    PatientID INT,
    FOREIGN KEY (PatientID) REFERENCES patient(PatientID)
);

-- Table: lab_test
CREATE TABLE IF NOT EXISTS lab_test (
    TestID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Result VARCHAR(200) NOT NULL,
    Date DATE NOT NULL,
    PatientID INT,
    FOREIGN KEY (PatientID) REFERENCES patient(PatientID)
);

-- Table: supplier
CREATE TABLE IF NOT EXISTS supplier (
    SupplierID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(50) NOT NULL,
    Address VARCHAR(200) NOT NULL
);

-- Table: pharmacy
CREATE TABLE IF NOT EXISTS pharmacy (
    PharmacyID INT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Location VARCHAR(200) NOT NULL,
    Phone VARCHAR(20) NOT NULL
);

-- Table: supplies (junction table)
CREATE TABLE IF NOT EXISTS supplies (
    SupplierID INT,
    PharmacyID INT,
    PRIMARY KEY (SupplierID, PharmacyID),
    FOREIGN KEY (SupplierID) REFERENCES supplier(SupplierID),
    FOREIGN KEY (PharmacyID) REFERENCES pharmacy(PharmacyID)
);

-- Table: handles (junction table)
CREATE TABLE IF NOT EXISTS handles (
    ReceptionID INT,
    PatientID INT,
    PRIMARY KEY (ReceptionID, PatientID),
    FOREIGN KEY (ReceptionID) REFERENCES reception(ReceptionID),
    FOREIGN KEY (PatientID) REFERENCES patient(PatientID)
);

-- Table: treats (junction table)
CREATE TABLE IF NOT EXISTS treats (
    DoctorID INT,
    PatientID INT,
    PRIMARY KEY (DoctorID, PatientID),
    FOREIGN KEY (DoctorID) REFERENCES doctor(DoctorID),
    FOREIGN KEY (PatientID) REFERENCES patient(PatientID)
);

-- Table: uses (junction table)
CREATE TABLE IF NOT EXISTS uses (
    DoctorID INT,
    EquipID INT,
    PRIMARY KEY (DoctorID, EquipID),
    FOREIGN KEY (DoctorID) REFERENCES doctor(DoctorID),
    FOREIGN KEY (EquipID) REFERENCES equipment(EquipID)
);

-- Insert sample data
INSERT INTO department VALUES
(1, 'Cardiology', 'Block A - 1st Floor', 'Dr. Rajesh Sharma'),
(2, 'Neurology', 'Block B - 2nd Floor', 'Dr. Meera Nair'),
(3, 'Orthopedics', 'Block C - Ground Floor', 'Dr. Sameer Kulkarni'),
(4, 'Pediatrics', 'Block A - 3rd Floor', 'Dr. Anjali Singh'),
(5, 'Dermatology', 'Block D - 1st Floor', 'Dr. Ritu Gupta'),
(6, 'ENT', 'Block C - 2nd Floor', 'Dr. Vikram Rao'),
(7, 'General Medicine', 'Block B - Ground Floor', 'Dr. Arvind Menon'),
(8, 'Gynecology', 'Block A - 4th Floor', 'Dr. Kavita Joshi'),
(9, 'Physiotherapy', 'Block D - 2nd Floor', 'Dr. Tejas Patel'),
(10, 'Emergency', 'Main Building', 'Dr. Sunil Verma');

INSERT INTO doctor VALUES
(101, 'Dr. Rajesh Sharma', 'Cardiologist', '9876543210', 1, 'password123'),
(102, 'Dr. Meera Nair', 'Neurologist', '9898989898', 2, 'password123'),
(103, 'Dr. Sameer Kulkarni', 'Orthopedic Surgeon', '9123456780', 3, 'password123'),
(104, 'Dr. Anjali Singh', 'Pediatrician', '9000001234', 4, 'password123'),
(105, 'Dr. Ritu Gupta', 'Dermatologist', '9988776655', 5, 'password123'),
(106, 'Dr. Vikram Rao', 'ENT Specialist', '9778899001', 6, 'password123'),
(107, 'Dr. Arvind Menon', 'General Physician', '9665544332', 7, 'password123'),
(108, 'Dr. Kavita Joshi', 'Gynecologist', '9556677889', 8, 'password123'),
(109, 'Dr. Tejas Patel', 'Physiotherapist', '9445566778', 9, 'password123'),
(110, 'Dr. Sunil Verma', 'Emergency Specialist', '9334455667', 10, 'password123');

INSERT INTO equipment VALUES
(201, 'ECG Machine', '2023-01-12', 'Good', 1),
(202, 'EEG Monitor', '2022-03-05', 'Excellent', 2),
(203, 'X-Ray Scanner', '2021-11-20', 'Fair', 3),
(204, 'Infant Incubator', '2023-07-22', 'Good', 4),
(205, 'Laser Therapy Machine', '2022-06-14', 'Excellent', 5),
(206, 'ENT Endoscope', '2021-09-18', 'Good', 6),
(207, 'BP Monitor', '2024-02-01', 'Excellent', 7),
(208, 'Ultrasound Machine', '2023-08-25', 'Good', 8),
(209, 'TENS Unit', '2022-12-19', 'Good', 9),
(210, 'Ventilator', '2024-01-03', 'Excellent', 10);

INSERT INTO restock_alert VALUES
(301, 'ECG Gel', 20, '2024-08-01', 201),
(302, 'EEG Caps', 10, '2024-07-15', 202),
(303, 'X-Ray Films', 50, '2024-07-20', 203),
(304, 'Incubator Filters', 5, '2024-06-30', 204),
(305, 'Dermal Cream Packs', 25, '2024-07-05', 205),
(306, 'Endoscope Tubes', 15, '2024-08-10', 206),
(307, 'BP Cuffs', 30, '2024-08-12', 207),
(308, 'Ultrasound Gel', 35, '2024-06-28', 208),
(309, 'Electrodes', 40, '2024-05-21', 209),
(310, 'Ventilator Tubes', 12, '2024-07-08', 210);

INSERT INTO staff VALUES
(401, 'Amit Kumar', '9877001122', 'Nurse', 101, 'password123'),
(402, 'Sneha Gupta', '9877001133', 'Assistant', 102, 'password123'),
(403, 'Rohit Sharma', '9877001144', 'Ward Boy', 103, 'password123'),
(404, 'Priya Singh', '9877001155', 'Nurse', 104, 'password123'),
(405, 'Deepak Verma', '9877001166', 'Lab Technician', 105, 'password123'),
(406, 'Anita Das', '9877001177', 'Nurse', 106, 'password123'),
(407, 'Salman Khan', '9877001188', 'Pharmacist', 107, 'password123'),
(408, 'Kajal Mehta', '9877001199', 'Receptionist', 108, 'password123'),
(409, 'Harsh Patel', '9877001200', 'Assistant', 109, 'password123'),
(410, 'Nisha Nair', '9877001211', 'Nurse', 110, 'password123');

INSERT INTO reception VALUES
(501, 'Asha Bhosale', '9123456700', 'Morning'),
(502, 'Ravi Kumar', '9123456701', 'Night'),
(503, 'Pooja Sharma', '9123456702', 'Evening'),
(504, 'Vinay Mehta', '9123456703', 'Morning'),
(505, 'Neha Jain', '9123456704', 'Night'),
(506, 'Sahil Kapoor', '9123456705', 'Evening'),
(507, 'Ritu Yadav', '9123456706', 'Morning'),
(508, 'Kabir Saxena', '9123456707', 'Evening'),
(509, 'Manjusha Rao', '9123456708', 'Night'),
(510, 'Jatin Shah', '9123456709', 'Morning');

INSERT INTO room VALUES
(601, 'General Ward', 10, 'Available'),
(602, 'Private Room', 2, 'Occupied'),
(603, 'ICU', 1, 'Available'),
(604, 'Semi-Private', 4, 'Occupied'),
(605, 'General Ward', 12, 'Available'),
(606, 'ICU', 1, 'Occupied'),
(607, 'Private Room', 2, 'Available'),
(608, 'Semi-Private', 4, 'Available'),
(609, 'General Ward', 8, 'Occupied'),
(610, 'ICU', 1, 'Available');

INSERT INTO patient VALUES
(701, 'Rahul Mehta', 32, 'Male', 601, 'password123'),
(702, 'Ananya Shah', 25, 'Female', 602, 'password123'),
(703, 'Vikram Rao', 45, 'Male', 603, 'password123'),
(704, 'Neha Patel', 29, 'Female', 604, 'password123'),
(705, 'Kishor Yadav', 50, 'Male', 605, 'password123'),
(706, 'Rashmi Verma', 33, 'Female', 606, 'password123'),
(707, 'Suresh Iyer', 41, 'Male', 607, 'password123'),
(708, 'Mansi Jain', 23, 'Female', 608, 'password123'),
(709, 'Pankaj Kumar', 38, 'Male', 609, 'password123'),
(710, 'Shreya Nair', 27, 'Female', 610, 'password123');

INSERT INTO billing VALUES
(801, 4500.00, '2024-07-01', 'Paid', 701),
(802, 7800.50, '2024-07-03', 'Unpaid', 702),
(803, 12000.00, '2024-07-05', 'Paid', 703),
(804, 5600.75, '2024-07-08', 'Unpaid', 704),
(805, 3000.00, '2024-07-10', 'Paid', 705),
(806, 9400.00, '2024-07-12', 'Paid', 706),
(807, 2200.50, '2024-07-15', 'Unpaid', 707),
(808, 11000.00, '2024-07-18', 'Paid', 708),
(809, 8900.25, '2024-07-19', 'Paid', 709),
(810, 15000.00, '2024-07-20', 'Unpaid', 710);

INSERT INTO lab_test VALUES
(901, 'Blood Test', 'Normal', '2024-07-01', 701),
(902, 'MRI Scan', 'Minor Abnormalities', '2024-07-03', 702),
(903, 'X-Ray', 'Fracture Detected', '2024-07-04', 703),
(904, 'Urine Test', 'Normal', '2024-07-05', 704),
(905, 'CT Scan', 'Mild Swelling', '2024-07-10', 705),
(906, 'Blood Sugar Test', 'High', '2024-07-11', 706),
(907, 'ECG', 'Irregular Pattern', '2024-07-13', 707),
(908, 'Thyroid Test', 'Normal', '2024-07-15', 708),
(909, 'Hemoglobin Test', 'Low', '2024-07-16', 709),
(910, 'Liver Function Test', 'Normal', '2024-07-17', 710);

INSERT INTO supplier VALUES
(1001, 'Medico Traders', '022-23456789', 'Mumbai'),
(1002, 'HealthPlus Supplies', '011-27894567', 'Delhi'),
(1003, 'CareMed Pharma', '079-26875432', 'Ahmedabad'),
(1004, 'Nirman Health Co.', '080-29563412', 'Bengaluru'),
(1005, 'LifeCare India', '044-26785431', 'Chennai'),
(1006, 'Aarogya Distributors', '040-27123456', 'Hyderabad'),
(1007, 'Wellness Traders', '0731-2456789', 'Indore'),
(1008, 'Prime Health Agency', '033-25678945', 'Kolkata'),
(1009, 'Safemed Supply', '020-26875432', 'Pune'),
(1010, 'MedExpress', '0522-2467890', 'Lucknow');

INSERT INTO pharmacy VALUES
(1101, 'Apollo Pharmacy', 'Ground Floor', '9123456700'),
(1102, 'MedPlus', 'Block A', '9123456701'),
(1103, 'Wellness Forever', 'Block B', '9123456702'),
(1104, 'Netmeds Store', 'Block C', '9123456703'),
(1105, 'HealthKart Pharmacy', 'Block D', '9123456704'),
(1106, 'PharmaEasy Store', 'Main Gate', '9123456705'),
(1107, 'Trust Pharmacy', 'Lobby Area', '9123456706'),
(1108, 'CityCare Medicals', 'Block F', '9123456707'),
(1109, 'Nova Pharmacy', 'Near Parking', '9123456708'),
(1110, 'HealthBuddy Medicals', 'Block E', '9123456709');

INSERT INTO supplies VALUES
(1001, 1101),
(1002, 1102),
(1003, 1103),
(1004, 1104),
(1005, 1105),
(1006, 1106),
(1007, 1107),
(1008, 1108),
(1009, 1109),
(1010, 1110);

INSERT INTO handles VALUES
(501, 701),
(502, 702),
(503, 703),
(504, 704),
(505, 705),
(506, 706),
(507, 707),
(508, 708),
(509, 709),
(510, 710);

INSERT INTO treats VALUES
(101, 701),
(102, 702),
(103, 703),
(104, 704),
(105, 705),
(106, 706),
(107, 707),
(108, 708),
(109, 709),
(110, 710);

INSERT INTO uses VALUES
(101, 201),
(102, 202),
(103, 203),
(104, 204),
(105, 205),
(106, 206),
(107, 207),
(108, 208),
(109, 209),
(110, 210);

