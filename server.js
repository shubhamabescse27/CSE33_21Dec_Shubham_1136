const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/studentDB';

// Middleware
app.use(express.json());

// Mongoose Schema & Model
const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 1 },
    course: { type: String, required: true, trim: true },
    branch: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema, 'students');

// Helper to validate MongoDB ObjectId format
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// CREATE - POST /students
app.post('/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    const savedStudent = await student.save();
    return res.status(201).json(savedStudent);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// READ - GET /students
app.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    return res.status(200).json(students);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// UPDATE - PUT /students/:id
app.put('/students/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid student ID format' });
  }

  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.status(200).json(updatedStudent);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Failed to update student' });
  }
});

// DELETE - DELETE /students/:id
app.delete('/students/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid student ID format' });
  }

  try {
    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.status(200).json({
      message: 'Student deleted successfully',
      deletedStudent,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete student' });
  }
});

// Connect to MongoDB before starting the Express server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB: studentDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });