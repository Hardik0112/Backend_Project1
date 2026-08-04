process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
process.env.DATABASE = process.env.DATABASE || 'mongodb://127.0.0.1:27017/studystack_test';

const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');

let server;
let port;

const request = (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const options = {
      hostname: '127.0.0.1',
      port: port,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let resBody = '';
      res.on('data', (chunk) => (resBody += chunk));
      res.on('end', () => {
        try {
          const json = resBody ? JSON.parse(resBody) : {};
          resolve({ status: res.statusCode, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, body: resBody });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (data) req.write(data);
    req.end();
  });
};

const runTests = async () => {
  console.log('--- STARTING COMPREHENSIVE API TEST SUITE ---');
  let passed = 0;
  let failed = 0;

  const assert = (condition, title, details = '') => {
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title} - ${details}`);
      failed++;
    }
  };

  try {
    await connectDB();
    await mongoose.connection.db.dropDatabase();

    server = http.createServer(app);
    await new Promise((res) => server.listen(0, res));
    port = server.address().port;
    console.log(`Test server running on port ${port}`);

    // 1. Root route
    let res = await request('GET', '/');
    assert(res.status === 200 && res.body === 'Welcome to the StudyStack API', 'GET / returns welcome message');

    // 2. Register Instructor
    const instructorData = {
      name: 'Test Instructor',
      email: 'instructor.test@example.com',
      password: 'password123',
      role: 'instructor'
    };
    res = await request('POST', '/register', instructorData);
    assert(res.status === 201 && res.body.token && res.body.user.role === 'instructor', 'POST /register instructor');
    const instructorToken = res.body.token;
    const instructorId = res.body.user.id;

    // 3. Register Student
    const studentData = {
      name: 'Test Student',
      email: 'student.test@example.com',
      password: 'password123',
      role: 'student'
    };
    res = await request('POST', '/register', studentData);
    assert(res.status === 201 && res.body.token && res.body.user.role === 'student', 'POST /register student');
    const studentToken = res.body.token;
    const studentId = res.body.user.id;

    // 4. Duplicate Register
    res = await request('POST', '/register', studentData);
    assert(res.status === 400, 'POST /register rejects duplicate email');

    // 5. Login
    res = await request('POST', '/login', { email: studentData.email, password: 'password123' });
    assert(res.status === 200 && res.body.token, 'POST /login with correct credentials');

    // 6. Invalid Login
    res = await request('POST', '/login', { email: studentData.email, password: 'wrongpassword' });
    assert(res.status === 401, 'POST /login rejects wrong password');

    // 7. Create Course without Token
    res = await request('POST', '/api/courses', { title: 'No Token Course', price: 100, instructor: 'None' });
    assert(res.status === 401, 'POST /api/courses fails without auth token');

    // 8. Create Course as Student (Forbidden)
    res = await request('POST', '/api/courses', { title: 'Forbidden Course', price: 100, instructor: 'Student' }, studentToken);
    assert(res.status === 403, 'POST /api/courses fails for student (Instructor only)');

    // 9. Create Course as Instructor (Success)
    res = await request('POST', '/api/courses', { title: 'MVC Architecture', price: 4999, instructor: 'Test Instructor' }, instructorToken);
    assert(res.status === 201 && res.body.title === 'MVC Architecture', 'POST /api/courses succeeds for instructor');
    const courseId = res.body._id;

    // 10. Get All Courses
    res = await request('GET', '/api/courses');
    assert(res.status === 200 && Array.isArray(res.body) && res.body.length === 1, 'GET /api/courses returns list');

    // 11. Get Course by ID
    res = await request('GET', `/api/courses/${courseId}`);
    assert(res.status === 200 && res.body.title === 'MVC Architecture', 'GET /api/courses/:id returns course');

    // 12. Update Course as Instructor
    res = await request('PUT', `/api/courses/${courseId}`, { price: 5999 }, instructorToken);
    assert(res.status === 200 && res.body.price === 5999, 'PUT /api/courses/:id updates course price');

    // 13. Get All Users (Protected)
    res = await request('GET', '/api/users', null, studentToken);
    assert(res.status === 200 && Array.isArray(res.body), 'GET /api/users returns users list');

    // 14. Get User by ID
    res = await request('GET', `/api/users/${studentId}`, null, studentToken);
    assert(res.status === 200 && res.body.email === studentData.email, 'GET /api/users/:id returns user details');

    // 15. Update User
    res = await request('PUT', `/api/users/${studentId}`, { name: 'Updated Student Name' }, studentToken);
    assert(res.status === 200 && res.body.name === 'Updated Student Name', 'PUT /api/users/:id updates user name');

    // 16. Delete Course as Instructor
    res = await request('DELETE', `/api/courses/${courseId}`, null, instructorToken);
    assert(res.status === 200, 'DELETE /api/courses/:id removes course');

    // 17. Delete User as Instructor
    res = await request('DELETE', `/api/users/${studentId}`, null, instructorToken);
    assert(res.status === 200, 'DELETE /api/users/:id removes user');

    // 18. Invalid Route (404)
    res = await request('GET', '/api/nonexistent');
    assert(res.status === 404, 'GET /api/nonexistent returns 404');

    console.log(`\n========================================`);
    console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    if (server) server.close();
    if (mongoose.connection.readyState !== 0) await mongoose.connection.close();
    process.exit(failed > 0 ? 1 : 0);
  }
};

runTests();
