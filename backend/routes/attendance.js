const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const attendanceController = require('../controllers/attendanceController');

router.post('/mark', authenticate, authorize('admin', 'teacher'), [
  body('class_id').isInt().withMessage('Valid class ID required'),
  body('subject_id').isInt().withMessage('Valid subject ID required'),
  body('date').isDate().withMessage('Valid date required'),
  body('records').isArray({ min: 1 }).withMessage('Attendance records required'),
], validate, attendanceController.markAttendance);

router.get('/class/:id', authenticate, authorize('admin', 'teacher'), attendanceController.getClassAttendance);

router.get('/student/:id', authenticate, attendanceController.getStudentAttendance);

router.get('/dashboard', authenticate, attendanceController.getDashboardStats);

router.get('/export', authenticate, authorize('admin', 'teacher'), attendanceController.exportAttendance);

router.put('/:id', authenticate, authorize('admin', 'teacher'), [
  body('status').isIn(['present', 'absent', 'late']).withMessage('Invalid status'),
], validate, attendanceController.updateAttendance);

module.exports = router;
