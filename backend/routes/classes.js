const router = require('express').Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const classController = require('../controllers/classController');

// ===== CLASSES =====
router.get('/', authenticate, classController.getClasses);

// Subjects global list - must be BEFORE /:id
router.get('/subjects/all', authenticate, classController.getSubjects);

// Class-Subject assignments - all assignments (admin)
router.get('/class-subjects/all', authenticate, authorize('admin'), classController.getAllClassSubjects);

// Class-Subject: get subjects for a specific class (used by attendance dropdown)
router.get('/:classId/subjects', authenticate, classController.getClassSubjects);

router.get('/:id', authenticate, classController.getClass);

router.post('/', authenticate, authorize('admin'), [
  body('class_name').trim().notEmpty().withMessage('Class name is required'),
  body('section').trim().notEmpty().withMessage('Section is required'),
], validate, classController.createClass);

router.delete('/:id', authenticate, authorize('admin'), classController.deleteClass);

router.post('/assign-student', authenticate, authorize('admin', 'teacher'), [
  body('student_id').isInt().withMessage('Valid student ID required'),
  body('class_id').isInt().withMessage('Valid class ID required'),
], validate, classController.assignStudent);

// ===== SUBJECTS =====
router.post('/subjects', authenticate, authorize('admin'), [
  body('subject_name').trim().notEmpty().withMessage('Subject name is required'),
], validate, classController.createSubject);

router.delete('/subjects/:id', authenticate, authorize('admin'), classController.deleteSubject);

// ===== CLASS-SUBJECT ASSIGNMENTS =====
router.post('/subjects/assign', authenticate, authorize('admin'), [
  body('class_id').isInt().withMessage('Valid class ID required'),
  body('subject_id').isInt().withMessage('Valid subject ID required'),
], validate, classController.assignSubjectToClass);

router.delete('/class-subjects/:id', authenticate, authorize('admin'), classController.removeSubjectFromClass);

module.exports = router;
