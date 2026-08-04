const Course = require('../models/Course');

// @desc    Get all courses (with optional instructor filter)
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.instructor) {
      filter.instructor = { $regex: req.query.instructor, $options: 'i' };
    }
    if (req.query.title) {
      filter.title = { $regex: req.query.title, $options: 'i' };
    }

    const courses = await Course.find(filter);
    res.status(200).json(courses);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.status(200).json(course);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a course
// @route   POST /api/courses
// @access  Private / Instructor
const createCourse = async (req, res, next) => {
  try {
    const { title, price, instructor } = req.body;

    if (!title || price === undefined || !instructor) {
      return res.status(400).json({ error: 'Please provide title, price, and instructor' });
    }

    const course = await Course.create({ title, price, instructor });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private / Instructor
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.status(200).json(course);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private / Instructor
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.status(200).json({ message: 'Course deleted successfully', course });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
};
