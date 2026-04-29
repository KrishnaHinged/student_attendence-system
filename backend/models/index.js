const User = require('./User');
const Student = require('./Student');
const Teacher = require('./Teacher');
const Class = require('./Class');
const Subject = require('./Subject');
const ClassSubject = require('./ClassSubject');
const Attendance = require('./Attendance');

// User <-> Student (one-to-one)
User.hasOne(Student, { foreignKey: 'user_id', as: 'student' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> Teacher (one-to-one)
User.hasOne(Teacher, { foreignKey: 'user_id', as: 'teacher' });
Teacher.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Class <-> Students (one-to-many)
Class.hasMany(Student, { foreignKey: 'class_id', as: 'students' });
Student.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// Class <-> Subjects (many-to-many via ClassSubject)
Class.belongsToMany(Subject, { through: ClassSubject, foreignKey: 'class_id', otherKey: 'subject_id', as: 'subjects' });
Subject.belongsToMany(Class, { through: ClassSubject, foreignKey: 'subject_id', otherKey: 'class_id', as: 'classes' });

// ClassSubject associations
ClassSubject.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });
ClassSubject.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });
ClassSubject.belongsTo(Teacher, { foreignKey: 'teacher_id', as: 'teacher' });
Teacher.hasMany(ClassSubject, { foreignKey: 'teacher_id', as: 'classSubjects' });

// Attendance associations
Attendance.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Student.hasMany(Attendance, { foreignKey: 'student_id', as: 'attendances' });

Attendance.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });
Class.hasMany(Attendance, { foreignKey: 'class_id', as: 'attendances' });

Attendance.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

Attendance.belongsTo(User, { foreignKey: 'marked_by', as: 'markedByUser' });

module.exports = {
  User,
  Student,
  Teacher,
  Class,
  Subject,
  ClassSubject,
  Attendance,
};
