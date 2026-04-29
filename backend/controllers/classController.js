const { Class, Student, Subject, ClassSubject, Teacher, User } = require('../models');
const { Op } = require('sequelize');

// Get all classes (role-filtered)
exports.getClasses = async (req, res) => {
  try {
    let where = {};

    // Teacher: only classes they are assigned to via class_subjects
    if (req.user.role === 'teacher' && req.user.teacher) {
      const teacherAssignments = await ClassSubject.findAll({
        where: { teacher_id: req.user.teacher.id },
        attributes: ['class_id'],
        raw: true,
      });
      const classIds = [...new Set(teacherAssignments.map(a => a.class_id))];
      where.id = { [Op.in]: classIds };
    }

    // Student: only their own class
    if (req.user.role === 'student' && req.user.student) {
      where.id = req.user.student.class_id;
    }

    const classes = await Class.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'students',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
        { model: Subject, as: 'subjects' },
      ],
      order: [['class_name', 'ASC']],
    });
    res.json({ classes });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create class
exports.createClass = async (req, res) => {
  try {
    const { class_name, section } = req.body;
    const cls = await Class.create({ class_name, section });
    res.status(201).json({ message: 'Class created', class: cls });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single class (with teacher validation)
exports.getClass = async (req, res) => {
  try {
    // Teacher: verify they are assigned to this class
    if (req.user.role === 'teacher' && req.user.teacher) {
      const assigned = await ClassSubject.findOne({
        where: { class_id: req.params.id, teacher_id: req.user.teacher.id },
      });
      if (!assigned) {
        return res.status(403).json({ message: 'You are not assigned to this class' });
      }
    }

    // Student: can only view their own class
    if (req.user.role === 'student' && req.user.student) {
      if (parseInt(req.params.id) !== req.user.student.class_id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const cls = await Class.findByPk(req.params.id, {
      include: [
        {
          model: Student,
          as: 'students',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
        { model: Subject, as: 'subjects' },
      ],
    });
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    res.json({ class: cls });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete class
exports.deleteClass = async (req, res) => {
  try {
    const cls = await Class.findByPk(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    await ClassSubject.destroy({ where: { class_id: cls.id } });
    await cls.destroy();
    res.json({ message: 'Class deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Assign student to class
exports.assignStudent = async (req, res) => {
  try {
    const { student_id, class_id } = req.body;
    const student = await Student.findByPk(student_id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await student.update({ class_id });
    res.json({ message: 'Student assigned to class' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all subjects (global list)
exports.getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll({ order: [['subject_name', 'ASC']] });
    res.json({ subjects });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Create subject
exports.createSubject = async (req, res) => {
  try {
    const { subject_name } = req.body;
    const subject = await Subject.create({ subject_name });
    res.status(201).json({ message: 'Subject created', subject });
  } catch (error) {
    console.error('Create subject error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete subject
exports.deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByPk(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    await ClassSubject.destroy({ where: { subject_id: subject.id } });
    await subject.destroy();
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ========== CLASS-SUBJECT MANAGEMENT ==========

// Get subjects assigned to a specific class (with teacher info)
// If user is a teacher, only return subjects assigned to them
exports.getClassSubjects = async (req, res) => {
  try {
    const { classId } = req.params;
    const where = { class_id: classId };

    // Teachers only see their own subjects
    if (req.user.role === 'teacher' && req.user.teacher) {
      where.teacher_id = req.user.teacher.id;
    }

    const classSubjects = await ClassSubject.findAll({
      where,
      include: [
        { model: Subject, as: 'subject' },
        {
          model: Teacher,
          as: 'teacher',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
      ],
    });

    const subjects = classSubjects.map((cs) => ({
      id: cs.subject_id,
      classSubjectId: cs.id,
      subject_name: cs.subject?.subject_name,
      teacher_id: cs.teacher_id,
      teacher_name: cs.teacher?.user?.name || 'Unassigned',
    }));

    res.json({ subjects });
  } catch (error) {
    console.error('Get class subjects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all class-subject assignments (for admin panel)
exports.getAllClassSubjects = async (req, res) => {
  try {
    const classSubjects = await ClassSubject.findAll({
      include: [
        { model: Class, as: 'class' },
        { model: Subject, as: 'subject' },
        {
          model: Teacher,
          as: 'teacher',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
      ],
      order: [[{ model: Class, as: 'class' }, 'class_name', 'ASC']],
    });
    res.json({ classSubjects });
  } catch (error) {
    console.error('Get all class subjects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Assign subject(s) to class with teacher (supports single or multiple)
exports.assignSubjectToClass = async (req, res) => {
  try {
    const { class_id, subject_id, subject_ids, teacher_id } = req.body;

    // Support both single subject_id and array subject_ids
    const ids = subject_ids || (subject_id ? [subject_id] : []);
    if (ids.length === 0) {
      return res.status(400).json({ message: 'At least one subject ID is required' });
    }

    const results = [];
    const skipped = [];

    for (const sid of ids) {
      const existing = await ClassSubject.findOne({
        where: { class_id, subject_id: sid },
      });
      if (existing) {
        if (teacher_id) {
          await existing.update({ teacher_id });
          results.push(existing);
        } else {
          skipped.push(sid);
        }
      } else {
        const cs = await ClassSubject.create({ class_id, subject_id: sid, teacher_id: teacher_id || null });
        results.push(cs);
      }
    }

    const msg = skipped.length > 0
      ? `Assigned ${results.length} subject(s). ${skipped.length} already assigned.`
      : `Assigned ${results.length} subject(s) to class`;

    res.status(201).json({ message: msg, classSubjects: results });
  } catch (error) {
    console.error('Assign subject error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Remove subject from class
exports.removeSubjectFromClass = async (req, res) => {
  try {
    const cs = await ClassSubject.findByPk(req.params.id);
    if (!cs) return res.status(404).json({ message: 'Assignment not found' });
    await cs.destroy();
    res.json({ message: 'Subject removed from class' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
