const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

// Import models to register associations
const { User, Student, Teacher, Class, Subject, ClassSubject } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('Database synced (tables recreated)');

    // Create admin
    const adminPass = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@attendance.com',
      password: adminPass,
      role: 'admin',
    });

    // Create classes
    const class10A = await Class.create({ class_name: '10th Grade', section: 'A' });
    const class10B = await Class.create({ class_name: '10th Grade', section: 'B' });
    const class12A = await Class.create({ class_name: '12th Grade', section: 'A' });

    // Create subjects
    const math = await Subject.create({ subject_name: 'Mathematics' });
    const physics = await Subject.create({ subject_name: 'Physics' });
    const english = await Subject.create({ subject_name: 'English' });
    const chemistry = await Subject.create({ subject_name: 'Chemistry' });

    // Create teachers
    const teacherPass = await bcrypt.hash('teacher123', 12);

    const teacher1User = await User.create({ name: 'John Smith', email: 'john@attendance.com', password: teacherPass, role: 'teacher' });
    const teacher1 = await Teacher.create({ user_id: teacher1User.id });

    const teacher2User = await User.create({ name: 'Sarah Johnson', email: 'sarah@attendance.com', password: teacherPass, role: 'teacher' });
    const teacher2 = await Teacher.create({ user_id: teacher2User.id });

    // Assign subjects to classes
    await ClassSubject.create({ class_id: class10A.id, subject_id: math.id, teacher_id: teacher1.id });
    await ClassSubject.create({ class_id: class10A.id, subject_id: physics.id, teacher_id: teacher2.id });
    await ClassSubject.create({ class_id: class10A.id, subject_id: english.id, teacher_id: teacher1.id });
    await ClassSubject.create({ class_id: class10B.id, subject_id: math.id, teacher_id: teacher2.id });
    await ClassSubject.create({ class_id: class10B.id, subject_id: chemistry.id, teacher_id: teacher1.id });
    await ClassSubject.create({ class_id: class12A.id, subject_id: physics.id, teacher_id: teacher2.id });
    await ClassSubject.create({ class_id: class12A.id, subject_id: english.id, teacher_id: teacher1.id });

    // Create students
    const studentPass = await bcrypt.hash('student123', 12);
    const studentNames = [
      'Alice Brown', 'Bob Wilson', 'Charlie Davis', 'Diana Martinez',
      'Eva Thomas', 'Frank Anderson', 'Grace Lee', 'Henry Taylor',
      'Iris Clark', 'Jack White', 'Katie Hall', 'Leo Young',
    ];

    for (let i = 0; i < studentNames.length; i++) {
      const user = await User.create({
        name: studentNames[i],
        email: `${studentNames[i].toLowerCase().replace(' ', '.')}@attendance.com`,
        password: studentPass,
        role: 'student',
      });
      const classId = i < 4 ? class10A.id : i < 8 ? class10B.id : class12A.id;
      await Student.create({
        user_id: user.id,
        roll_number: `STU${String(user.id).padStart(4, '0')}`,
        class_id: classId,
      });
    }

    console.log('Seed data created successfully!');
    console.log('---');
    console.log('Admin: admin@attendance.com / admin123');
    console.log('Teacher: john@attendance.com / teacher123');
    console.log('Student: alice.brown@attendance.com / student123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
