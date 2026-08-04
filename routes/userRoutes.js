const express = require('express');
const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { protect, requireInstructor } = require('../middlewares/auth');

const router = express.Router();

router.post('/', protect, requireInstructor, createUser);
router.get('/', protect, getUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, requireInstructor, deleteUser);

module.exports = router;
