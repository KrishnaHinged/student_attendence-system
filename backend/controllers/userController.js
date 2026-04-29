const bcrypt = require('bcryptjs');
const { User, Student, Teacher, Class, ClassSubject } = require('../models');
const { Op } = require('sequelize');

// Get users (role-scoped)
exports.getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const where = {};

    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    // Teacher: only see students in their assigned classes
    if (req.user.role === 'teacher' && req.user.teacher) {
      const assignments = await ClassSubject.findAll({
        where: { teacher_id: req.user.teacher.id },
        attributes: ['class_id'],
        raw: true,
      });
      const teacherClassIds = [...new Set(assignments.map(a => a.class_id))];

      // Teacher can only see students in their classes
      const studentsInClasses = await Student.findAll({
        where: { class_id: { [Op.in]: teacherClassIds } },
        attributes: ['user_id'],
        raw: true,
      });
      const studentUserIds = studentsInClasses.map(s => s.user_id);

      // Force role filter to student and limit by user IDs
      where.role = 'student';
      where.id = { [Op.in]: studentUserIds };
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [
        { model: Student, as: 'student', include: [{ model: Class, as: 'class' }] },
        { model: Teacher, as: 'teacher' },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create user (admin only)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, roll_number, class_id } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword, role });

    if (role === 'student') {
      await Student.create({
        user_id: user.id,
        roll_number: roll_number || `STU${String(user.id).padStart(4, '0')}`,
        class_id: class_id || null,
      });
    } else if (role === 'teacher') {
      await Teacher.create({ user_id: user.id });
    }

    const created = await User.findByPk(user.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [
        { model: Student, as: 'student' },
        { model: Teacher, as: 'teacher' },
      ],
    });

    res.status(201).json({ message: 'User created', user: created });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting yourself
    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    await Student.destroy({ where: { user_id: user.id } });
    await Teacher.destroy({ where: { user_id: user.id } });
    await user.destroy();

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user (admin only)
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, roll_number, class_id } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    await user.update({
      name: name || user.name,
      email: email || user.email,
      role: role || user.role,
    });

    // Update student-specific fields
    if (user.role === 'student') {
      const student = await Student.findOne({ where: { user_id: user.id } });
      if (student) {
        const updates = {};
        if (roll_number !== undefined) updates.roll_number = roll_number;
        if (class_id !== undefined) updates.class_id = class_id || null;
        if (Object.keys(updates).length > 0) {
          await student.update(updates);
        }
      }
    }

    const updated = await User.findByPk(user.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [
        { model: Student, as: 'student', include: [{ model: Class, as: 'class' }] },
        { model: Teacher, as: 'teacher' },
      ],
    });

    res.json({ message: 'User updated', user: updated });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByPk(req.user.id);

    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    await user.update({ name: name || user.name, email: email || user.email });

    res.json({
      message: 'Profile updated',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
