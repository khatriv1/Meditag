const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Patient = require('../models/Patient');

router.post('/add', async (req, res) => {
  try {
    const { name, dob, criticalData } = req.body;

    if (!name || !dob) {
      return res.status(400).json({ error: 'Name and date of birth are required.' });
    }

    let savedPatient;
    let retries = 5;

    while (retries > 0) {
      try {
        const newPatient = new Patient({ name, dob, criticalData });
        savedPatient = await newPatient.save();
        break;
      } catch (err) {
        if (err.code === 11000 && retries > 1) {
          retries--;
          continue;
        }
        throw err;
      }
    }

    res.status(201).json({ message: 'Patient added successfully', data: savedPatient });
  } catch (error) {
    console.error('Error adding patient:', error.message);
    res.status(500).json({ error: 'Server error while adding patient.' });
  }
});

router.get('/lookup/:id', async (req, res) => {
  try {
    const id = req.params.id;
    let patient;

    if (mongoose.Types.ObjectId.isValid(id)) {
      patient = await Patient.findById(id);
    }

    if (!patient) {
      patient = await Patient.findOne({ patientId: id.toUpperCase() });
    }

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found.' });
    }

    res.json({ data: patient });
  } catch (error) {
    console.error('Error fetching patient:', error.message);
    res.status(500).json({ error: 'Server error while fetching patient.' });
  }
});

module.exports = router;
