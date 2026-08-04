const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Course price is required'],
      min: [0, 'Price should be greater than 0']
    },
    instructor: {
      type: String,
      required: [true, 'Instructor name is required'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema, 'Courses');
