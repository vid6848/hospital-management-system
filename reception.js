const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get reception profile
router.get('/profile/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM reception WHERE ReceptionID = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Reception not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all patients
router.get('/patients', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, r.Type as RoomType, r.Status as RoomStatus
       FROM patient p
       LEFT JOIN room r ON p.RoomID = r.RoomID
       ORDER BY p.PatientID`
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get patients handled by reception
router.get('/handled-patients/:receptionId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, r.Type as RoomType
       FROM patient p
       INNER JOIN handles h ON p.PatientID = h.PatientID
       LEFT JOIN room r ON p.RoomID = r.RoomID
       WHERE h.ReceptionID = ?`,
      [req.params.receptionId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all rooms
router.get('/rooms', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM room ORDER BY RoomID');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all doctors
router.get('/doctors', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, dep.Name as DeptName
       FROM doctor d
       LEFT JOIN department dep ON d.DeptID = dep.DeptID
       ORDER BY d.DoctorID`
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new patient
router.post('/add-patient', authenticateToken, async (req, res) => {
  const { name, age, gender, roomId, password } = req.body;

  try {
    // Get the next patient ID
    const [maxId] = await db.query('SELECT MAX(PatientID) as maxId FROM patient');
    const newPatientId = (maxId[0].maxId || 700) + 1;

    // Insert patient
    await db.query(
      'INSERT INTO patient (PatientID, Name, Age, Gender, RoomID, Password) VALUES (?, ?, ?, ?, ?, ?)',
      [newPatientId, name, age, gender, roomId, password]
    );

    res.json({ message: 'Patient added successfully', patientId: newPatientId });
  } catch (error) {
    console.error('Error adding patient:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add new doctor
router.post('/add-doctor', authenticateToken, async (req, res) => {
  const { name, specialization, phone, deptId, password } = req.body;

  try {
    // Get the next doctor ID
    const [maxId] = await db.query('SELECT MAX(DoctorID) as maxId FROM doctor');
    const newDoctorId = (maxId[0].maxId || 100) + 1;

    // Insert doctor
    await db.query(
      'INSERT INTO doctor (DoctorID, Name, Specialization, Phone, DeptID, Password) VALUES (?, ?, ?, ?, ?, ?)',
      [newDoctorId, name, specialization, phone, deptId, password]
    );

    res.json({ message: 'Doctor added successfully', doctorId: newDoctorId });
  } catch (error) {
    console.error('Error adding doctor:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete patient
router.delete('/delete-patient/:patientId', authenticateToken, async (req, res) => {
  const { patientId } = req.params;

  try {
    // Delete related records first
    await db.query('DELETE FROM treats WHERE PatientID = ?', [patientId]);
    await db.query('DELETE FROM handles WHERE PatientID = ?', [patientId]);
    await db.query('DELETE FROM billing WHERE PatientID = ?', [patientId]);
    await db.query('DELETE FROM lab_test WHERE PatientID = ?', [patientId]);
    await db.query('DELETE FROM patient WHERE PatientID = ?', [patientId]);

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete doctor
router.delete('/delete-doctor/:doctorId', authenticateToken, async (req, res) => {
  const { doctorId } = req.params;

  try {
    // Check for upcoming appointments (trigger will also check, but good to inform user)
    const [appointments] = await db.query(
      'SELECT COUNT(*) as count FROM appointment WHERE DoctorID = ? AND AppointmentDate >= CURDATE()',
      [doctorId]
    );

    if (appointments[0].count > 0) {
      return res.status(400).json({ 
        message: `Cannot delete doctor. Doctor has ${appointments[0].count} upcoming appointment(s).` 
      });
    }

    // Delete related records first
    await db.query('DELETE FROM treats WHERE DoctorID = ?', [doctorId]);
    await db.query('DELETE FROM uses WHERE DoctorID = ?', [doctorId]);
    await db.query('DELETE FROM staff WHERE DoctorID = ?', [doctorId]);
    await db.query('DELETE FROM appointment WHERE DoctorID = ?', [doctorId]);
    await db.query('DELETE FROM doctor WHERE DoctorID = ?', [doctorId]);

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    if (error.sqlMessage && error.sqlMessage.includes('appointments')) {
      res.status(400).json({ message: error.sqlMessage });
    } else {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
});

module.exports = router;