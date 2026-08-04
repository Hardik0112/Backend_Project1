require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const Course = require('./models/Course');
const User = require('./models/User');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Course.deleteMany();
    await User.deleteMany();

    console.log('Seeding courses...');
    const coursesPath = path.join(__dirname, 'data', 'courses.json');
    const coursesData = JSON.parse(fs.readFileSync(coursesPath, 'utf-8'));
    await Course.insertMany(coursesData);
    console.log(`Seeded ${coursesData.length} courses.`);

    console.log('Seeding default instructor user...');
    await User.create({
      name: 'Instructor Admin',
      email: 'instructor@studystack.com',
      password: 'password123',
      role: 'instructor'
    });

    console.log('Seeding default student user...');
    await User.create({
      name: 'John Student',
      email: 'student@studystack.com',
      password: 'password123',
      role: 'student'
    });

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
