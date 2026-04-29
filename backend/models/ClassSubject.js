const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassSubject = sequelize.define('ClassSubject', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  class_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  subject_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  teacher_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'class_subjects',
  timestamps: false,
});

module.exports = ClassSubject;
