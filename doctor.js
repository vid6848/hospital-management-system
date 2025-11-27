const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get doctor profile
router.get('/profile/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, dep.Name as DeptName, dep.Location 
       FROM doctor d 
       LEFT JOIN department dep ON d.DeptID = dep.DeptID 
       WHERE d.DoctorID = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get patients treated by doctor
router.get('/patients/:doctorId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, r.Type as RoomType, r.Status as RoomStatus
       FROM patient p
       INNER JOIN treats t ON p.PatientID = t.PatientID
       LEFT JOIN room r ON p.RoomID = r.RoomID
       WHERE t.DoctorID = ?`,
      [req.params.doctorId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get equipment used by doctor
router.get('/equipment/:doctorId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.*, d.Name as DeptName
       FROM equipment e
       INNER JOIN uses u ON e.EquipID = u.EquipID
       LEFT JOIN department d ON e.DeptID = d.DeptID
       WHERE u.DoctorID = ?`,
      [req.params.doctorId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get staff under doctor
router.get('/staff/:doctorId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM staff WHERE DoctorID = ?',
      [req.params.doctorId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new patient (assigned to this doctor)
router.post('/add-patient', authenticateToken, async (req, res) => {
  const { name, age, gender, roomId, password, doctorId } = req.body;

  try {
    // Get the next patient ID
    const [maxId] = await db.query('SELECT MAX(PatientID) as maxId FROM patient');
    const newPatientId = (maxId[0].maxId || 700) + 1;

    // Insert patient
    await db.query(
      'INSERT INTO patient (PatientID, Name, Age, Gender, RoomID, Password) VALUES (?, ?, ?, ?, ?, ?)',
      [newPatientId, name, age, gender, roomId, password]
    );

    // Link patient to doctor
    await db.query(
      'INSERT INTO treats (DoctorID, PatientID) VALUES (?, ?)',
      [doctorId, newPatientId]
    );

    res.json({ message: 'Patient added successfully', patientId: newPatientId });
  } catch (error) {
    console.error('Error adding patient:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete patient
router.delete('/delete-patient/:patientId', authenticateToken, async (req, res) => {
  const { patientId } = req.params;

  try {
    // Delete from treats (doctor-patient relationship)
    await db.query('DELETE FROM treats WHERE PatientID = ?', [patientId]);
    
    // Delete from handles (reception-patient relationship)
    await db.query('DELETE FROM handles WHERE PatientID = ?', [patientId]);
    
    // Delete billing records
    await db.query('DELETE FROM billing WHERE PatientID = ?', [patientId]);
    
    // Delete lab tests
    await db.query('DELETE FROM lab_test WHERE PatientID = ?', [patientId]);
    
    // Finally delete patient
    await db.query('DELETE FROM patient WHERE PatientID = ?', [patientId]);

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;