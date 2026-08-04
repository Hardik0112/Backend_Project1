const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createToken = (user) => {
  const secret = process.env.JWT_SECRET || 'studystack_super_secret_jwt_key_2026';
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    secret,
    { expiresIn: '1d' }
  );
};

const buildAuthResponse = (user, token) => ({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  }
});

// @desc    Register new user
// @route   POST /register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide name, email, and password' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student'
    });

    const token = createToken(user);
    res.status(201).json(buildAuthResponse(user, token));
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid Credentials' });
    }

    const token = createToken(user);
    res.status(200).json(buildAuthResponse(user, token));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login
};
