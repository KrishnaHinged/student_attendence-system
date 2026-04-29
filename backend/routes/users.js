const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const userController = require('../controllers/userController');

router.get('/', authenticate, authorize('admin', 'teacher'), userController.getUsers);

router.post('/', authenticate, authorize('admin', 'teacher'), [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['admin', 'teacher', 'student']).withMessage('Invalid role'),
], validate, userController.createUser);

// PUT /profile BEFORE /:id to avoid matching 'profile' as an id param
router.put('/profile', authenticate, [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
], validate, userController.updateProfile);

router.put('/:id', authenticate, authorize('admin'), [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('role').optional().isIn(['admin', 'teacher', 'student']).withMessage('Invalid role'),
], validate, userController.updateUser);

router.delete('/:id', authenticate, authorize('admin'), userController.deleteUser);

module.exports = router;
