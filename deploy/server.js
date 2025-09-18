require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory store (demo only)
const students = [];

// Validation helper
function validateStudentPayload(payload) {
  const { name, age, course, year } = payload;
  if (!name || !age || !course || !year) {
    return { valid: false, message: 'name, age, course, and year are required.' };
  }
  const ageNum = Number(age);
  if (!Number.isFinite(ageNum) || ageNum < 0) {
    return { valid: false, message: 'age must be a valid non-negative number.' };
  }
  const yearNum = Number(year);
  if (!Number.isFinite(yearNum) || yearNum <= 0) {
    return { valid: false, message: 'year must be a valid positive number.' };
  }
  return { valid: true, age: ageNum, year: yearNum };
}

// POST /students - add new student
app.post('/students', (req, res) => {
  try {
    const { name, age, course, year, status } = req.body;
    const check = validateStudentPayload({ name, age, course, year });
    if (!check.valid) return res.status(400).json({ error: check.message });

    const student = {
      id: uuidv4(),            // unique id
      name: name.trim(),
      age: check.age,
      course: course.trim(),
      year: check.year,
      status: status ? String(status).trim() : 'active',
      createdAt: new Date().toISOString()
    };
    students.push(student);
    return res.status(201).json(student);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /students - list all
app.get('/students', (req, res) => {
  try {
    return res.json(students);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// health
app.get('/', (req, res) => res.send('Student API is running'));

// listen on Render-provided PORT or 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
