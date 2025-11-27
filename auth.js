const express = require('express');
const router = express.Router();
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

// Doctor Login
router.post('/login/doctor', async (req, res) => {
  const { doctorId, password } = req.body;

  try {
    const [rows] = await db.query(
      'SELECT * FROM doctor WHERE DoctorID = ? AND Password = ?',
      [doctorId, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const doctor = rows[0];
    const token = jwt.sign(
      { id: doctor.DoctorID, role: 'doctor', name: doctor.Name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: doctor.DoctorID,
        name: doctor.Name,
        specialization: doctor.Specialization,
        role: 'doctor'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Patient Login
router.post('/login/patient', async (req, res) => {
  const { patientId, password } = req.body;

  try {
    const [rows] = await db.query(
      'SELECT * FROM patient WHERE PatientID = ? AND Password = ?',
      [patientId, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const patient = rows[0];
    const token = jwt.sign(
      { id: patient.PatientID, role: 'patient', name: patient.Name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: patient.PatientID,
        name: patient.Name,
        age: patient.Age,
        gender: patient.Gender,
        role: 'patient'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reception Login
router.post('/login/reception', async (req, res) => {
  const { receptionId, password } = req.body;

  try {
    const [rows] = await db.query(
      'SELECT * FROM reception WHERE ReceptionID = ?',
      [receptionId]
    );

    if (rows.length === 0 || password !== 'reception123') {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const reception = rows[0];
    const token = jwt.sign(
      { id: reception.ReceptionID, role: 'reception', name: reception.Name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: reception.ReceptionID,
        name: reception.Name,
        shift: reception.Shift,
        role: 'reception'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;