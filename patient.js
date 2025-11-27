const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get patient profile
router.get('/profile/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, r.Type as RoomType, r.Capacity, r.Status as RoomStatus
       FROM patient p
       LEFT JOIN room r ON p.RoomID = r.RoomID
       WHERE p.PatientID = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get billing information
router.get('/billing/:patientId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM billing WHERE PatientID = ? ORDER BY Date DESC',
      [req.params.patientId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get lab test results
router.get('/tests/:patientId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM lab_test WHERE PatientID = ? ORDER BY Date DESC',
      [req.params.patientId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get treating doctors
router.get('/doctors/:patientId', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, dep.Name as DeptName
       FROM doctor d
       INNER JOIN treats t ON d.DoctorID = t.DoctorID
       LEFT JOIN department dep ON d.DeptID = dep.DeptID
       WHERE t.PatientID = ?`,
      [req.params.patientId]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;