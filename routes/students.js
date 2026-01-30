const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const multer = require('multer');
const path = require('path');

// Configure multer for photo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// GET /students - View all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find({});
    res.render('index', { students });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// GET /students/new - Show add form
router.get('/new', (req, res) => {
  res.render('add');
});

// POST /students - Add new student
router.post('/', (req, res, next) => {
  upload.single('photo')(req, res, function (err) {
    if (err) {
      console.error('Upload Error:', err);
      return res.status(500).send('File upload error: ' + err.message);
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, rollNumber, department, year, cgpa, profession } = req.body;
    const photoPath = req.file ? '/uploads/' + req.file.filename : null;

    const newStudent = new Student({
      name,
      rollNumber,
      department,
      year: parseInt(year),
      cgpa: parseFloat(cgpa),
      profession,
      photo: photoPath
    });

    await newStudent.save();
    res.redirect('/students');
  } catch (err) {
    console.error('Save Error:', err);
    res.status(500).send('Server Error: ' + err.message);
  }
});

// GET /students/:id/edit - Show edit form
router.get('/:id/edit', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).send('Student not found');
    }
    res.render('edit', { student });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// PUT /students/:id - Update student
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    const { name, rollNumber, department, year, cgpa, profession } = req.body;

    const updateData = {};
    if (name !== undefined && name !== '') updateData.name = name;
    if (rollNumber !== undefined && rollNumber !== '') updateData.rollNumber = rollNumber;
    if (department !== undefined && department !== '') updateData.department = department;
    if (profession !== undefined && profession !== '') updateData.profession = profession;

    if (year !== undefined && year !== '') {
      const parsedYear = parseInt(year);
      if (isNaN(parsedYear)) {
        return res.status(400).send('Invalid year');
      }
      updateData.year = parsedYear;
    }

    if (cgpa !== undefined && cgpa !== '') {
      const parsedCgpa = parseFloat(cgpa);
      if (isNaN(parsedCgpa)) {
        return res.status(400).send('Invalid CGPA');
      }
      updateData.cgpa = parsedCgpa;
    }

    if (req.file) {
      updateData.photo = '/uploads/' + req.file.filename;
    }

    await Student.findByIdAndUpdate(req.params.id, updateData, { runValidators: true });
    res.redirect('/students');
  } catch (err) {
    console.error('Error updating student:', err);
    res.status(500).send(err.message || 'Server Error');
  }
});

// DELETE /students/:id - Delete student
router.delete('/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect('/students');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
