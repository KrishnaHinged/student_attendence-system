const { Attendance, Student, Class, Subject, User } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// Mark attendance (teacher)
exports.markAttendance = async (req, res) => {
  try {
    const { class_id, subject_id, date, records } = req.body;
    // records: [{ student_id, status }]

    if (!subject_id) {
      return res.status(400).json({ message: 'Subject is required for attendance' });
    }

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'Attendance records required' });
    }

    // Teacher: verify they are assigned to this class+subject
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const assigned = await ClassSubject.findOne({
        where: { class_id, subject_id, teacher_id: req.user.teacher.id },
      });
      if (!assigned) {
        return res.status(403).json({ message: 'You are not assigned to this class/subject' });
      }
    }

    const results = [];

    for (const record of records) {
      const [attendance, created] = await Attendance.findOrCreate({
        where: {
          student_id: record.student_id,
          class_id,
          subject_id,
          date,
        },
        defaults: {
          status: record.status,
          marked_by: req.user.id,
        },
      });

      if (!created) {
        // Update existing record
        await attendance.update({
          status: record.status,
          marked_by: req.user.id,
        });
      }

      results.push(attendance);
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.to(`class_${class_id}`).emit('attendance_updated', {
        class_id,
        subject_id,
        date,
        records: results,
      });

      // Also notify individual students in their personal rooms
      for (const record of records) {
        const studentRecord = await Student.findByPk(record.student_id);
        if (studentRecord) {
          io.to(`user_${studentRecord.user_id}`).emit('attendance_updated', {
            class_id,
            subject_id,
            date,
            status: record.status,
          });
        }
      }
    }

    res.json({ message: 'Attendance marked successfully', attendance: results });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get attendance by class (role-filtered)
exports.getClassAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, subject_id } = req.query;

    // Teacher: verify they are assigned to this class
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const assignedWhere = { class_id: id, teacher_id: req.user.teacher.id };
      if (subject_id) assignedWhere.subject_id = subject_id;
      const assigned = await ClassSubject.findOne({ where: assignedWhere });
      if (!assigned) {
        return res.status(403).json({ message: 'You are not assigned to this class' });
      }
    }

    const where = { class_id: id };
    if (date) where.date = date;
    if (subject_id) where.subject_id = subject_id;

    // Teacher: only see attendance for their assigned subjects
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const teacherSubjects = await ClassSubject.findAll({
        where: { class_id: id, teacher_id: req.user.teacher.id },
        attributes: ['subject_id'],
        raw: true,
      });
      const subjectIds = teacherSubjects.map(s => s.subject_id);
      where.subject_id = { [Op.in]: subjectIds };
    }

    const attendance = await Attendance.findAll({
      where,
      include: [
        {
          model: Student,
          as: 'student',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
        { model: Subject, as: 'subject' },
      ],
      order: [['date', 'DESC']],
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Get class attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get attendance by student (role-validated)
exports.getStudentAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { from, to, subject_id } = req.query;

    // Student: can only view their own attendance
    if (req.user.role === 'student' && req.user.student) {
      if (parseInt(id) !== req.user.student.id) {
        return res.status(403).json({ message: 'You can only view your own attendance' });
      }
    }

    // Teacher: can only view students in their assigned classes
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const assignments = await ClassSubject.findAll({
        where: { teacher_id: req.user.teacher.id },
        attributes: ['class_id'],
        raw: true,
      });
      const teacherClassIds = [...new Set(assignments.map(a => a.class_id))];
      const student = await Student.findByPk(id);
      if (!student || !teacherClassIds.includes(student.class_id)) {
        return res.status(403).json({ message: 'You do not have access to this student' });
      }
    }

    const where = { student_id: id };
    if (from && to) {
      where.date = { [Op.between]: [from, to] };
    } else if (from) {
      where.date = { [Op.gte]: from };
    } else if (to) {
      where.date = { [Op.lte]: to };
    }
    if (subject_id) {
      where.subject_id = subject_id;
    }

    const attendance = await Attendance.findAll({
      where,
      include: [
        { model: Class, as: 'class' },
        { model: Subject, as: 'subject' },
      ],
      order: [['date', 'DESC']],
    });

    // Overall stats
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const percentage = total > 0 ? ((present + late) / total * 100).toFixed(1) : 0;

    // Subject-wise stats
    const subjectMap = {};
    attendance.forEach((a) => {
      const subName = a.subject?.subject_name || 'Unknown';
      const subId = a.subject_id;
      if (!subjectMap[subId]) {
        subjectMap[subId] = { subject_id: subId, subject_name: subName, total: 0, present: 0, absent: 0, late: 0 };
      }
      subjectMap[subId].total++;
      subjectMap[subId][a.status]++;
    });

    const subjectStats = Object.values(subjectMap).map((s) => ({
      ...s,
      percentage: s.total > 0 ? parseFloat(((s.present + s.late) / s.total * 100).toFixed(1)) : 0,
    }));

    res.json({
      attendance,
      stats: { total, present, absent, late, percentage: parseFloat(percentage) },
      subjectStats,
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Dashboard stats (role-scoped)
exports.getDashboardStats = async (req, res) => {
  try {
    const { ClassSubject } = require('../models');
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    let scopeFilter = {};  // attendance where clause for role scoping
    let classIds = null;

    // Teacher: scope to their assigned classes + subjects
    if (req.user.role === 'teacher' && req.user.teacher) {
      const assignments = await ClassSubject.findAll({
        where: { teacher_id: req.user.teacher.id },
        attributes: ['class_id', 'subject_id'],
        raw: true,
      });
      classIds = [...new Set(assignments.map(a => a.class_id))];
      const subjectIds = [...new Set(assignments.map(a => a.subject_id))];
      scopeFilter = {
        class_id: { [Op.in]: classIds },
        subject_id: { [Op.in]: subjectIds },
      };
    }

    // Counts
    const totalStudents = classIds
      ? await Student.count({ where: { class_id: { [Op.in]: classIds } } })
      : await Student.count();
    const totalTeachers = await User.count({ where: { role: 'teacher' } });
    const totalClasses = classIds ? classIds.length : await Class.count();

    // Today's attendance
    const todayWhere = { date: today, ...scopeFilter };
    const todayAttendance = await Attendance.findAll({ where: todayWhere });

    const todayTotal = todayAttendance.length;
    const todayPresent = todayAttendance.filter(a => a.status === 'present').length;
    const todayLate = todayAttendance.filter(a => a.status === 'late').length;
    const todayAbsent = todayAttendance.filter(a => a.status === 'absent').length;
    const todayPercentage = todayTotal > 0 ? (((todayPresent + todayLate) / todayTotal) * 100).toFixed(1) : 0;

    // Weekly attendance
    const weeklyWhere = { date: { [Op.gte]: weekAgo.toISOString().split('T')[0] }, ...scopeFilter };
    const weeklyAttendance = await Attendance.findAll({
      where: weeklyWhere,
      attributes: [
        'date',
        'status',
        [sequelize.fn('COUNT', sequelize.col('Attendance.id')), 'count'],
      ],
      group: ['date', 'status'],
      order: [['date', 'ASC']],
      raw: true,
    });

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalClasses,
        todayPresent,
        todayAbsent,
        todayLate,
        todayPercentage: parseFloat(todayPercentage),
      },
      weeklyAttendance,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update single attendance record (role-validated)
exports.updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const attendance = await Attendance.findByPk(id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    // Teacher: verify they are assigned to this class+subject
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const assigned = await ClassSubject.findOne({
        where: {
          class_id: attendance.class_id,
          subject_id: attendance.subject_id,
          teacher_id: req.user.teacher.id,
        },
      });
      if (!assigned) {
        return res.status(403).json({ message: 'You are not assigned to this class/subject' });
      }
    }

    await attendance.update({ status, marked_by: req.user.id });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`class_${attendance.class_id}`).emit('attendance_updated', {
        class_id: attendance.class_id,
        subject_id: attendance.subject_id,
        date: attendance.date,
        records: [attendance],
      });
    }

    res.json({ message: 'Attendance updated', attendance });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Export attendance as CSV (role-scoped)
exports.exportAttendance = async (req, res) => {
  try {
    const { class_id, from, to } = req.query;
    const where = {};
    if (class_id) where.class_id = class_id;
    if (from && to) where.date = { [Op.between]: [from, to] };

    // Teacher: scope export to their assigned classes + subjects
    if (req.user.role === 'teacher' && req.user.teacher) {
      const { ClassSubject } = require('../models');
      const assignments = await ClassSubject.findAll({
        where: { teacher_id: req.user.teacher.id },
        attributes: ['class_id', 'subject_id'],
        raw: true,
      });
      const teacherClassIds = [...new Set(assignments.map(a => a.class_id))];
      const teacherSubjectIds = [...new Set(assignments.map(a => a.subject_id))];
      where.class_id = where.class_id
        ? { [Op.and]: [where.class_id, { [Op.in]: teacherClassIds }] }
        : { [Op.in]: teacherClassIds };
      where.subject_id = { [Op.in]: teacherSubjectIds };
    }

    const attendance = await Attendance.findAll({
      where,
      include: [
        { model: Student, as: 'student', include: [{ model: User, as: 'user', attributes: ['name'] }] },
        { model: Class, as: 'class' },
        { model: Subject, as: 'subject' },
      ],
      order: [['date', 'DESC']],
      raw: true,
      nest: true,
    });

    const csvData = attendance.map(a => ({
      Date: a.date,
      Student: a.student?.user?.name || '',
      Class: a.class?.class_name || '',
      Section: a.class?.section || '',
      Subject: a.subject?.subject_name || '',
      Status: a.status,
    }));

    const { Parser } = require('json2csv');
    const parser = new Parser();
    const csv = parser.parse(csvData);

    res.header('Content-Type', 'text/csv');
    res.attachment('attendance.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
