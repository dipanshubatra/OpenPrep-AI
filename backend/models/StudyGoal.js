const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

/**
 * StudyGoal — stores personal learning goals with milestones and progress tracking.
 * Students define what they want to achieve, set target dates, and track progress
 * through milestones. AI generates insights on goal attainment likelihood.
 */
const StudyGoal = sequelize.define(
  'StudyGoal',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user: { type: DataTypes.UUID, allowNull: false },
    exam: { type: DataTypes.UUID, allowNull: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, defaultValue: '' },
    goalType: {
      type: DataTypes.ENUM('score_target', 'topic_mastery', 'study_hours', 'quiz_count', 'custom'),
      defaultValue: 'custom',
    },
    targetValue: { type: DataTypes.FLOAT, defaultValue: 0 },
    currentValue: { type: DataTypes.FLOAT, defaultValue: 0 },
    unit: { type: DataTypes.STRING, defaultValue: '' },
    targetDate: { type: DataTypes.DATEONLY, allowNull: false },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'paused', 'expired', 'abandoned'),
      defaultValue: 'active',
    },
    priority: { type: DataTypes.ENUM('high', 'medium', 'low'), defaultValue: 'medium' },
    milestones: { type: DataTypes.JSONB, defaultValue: [] },
    aiInsights: { type: DataTypes.JSONB, defaultValue: {} },
    completionPct: { type: DataTypes.FLOAT, defaultValue: 0 },
    subjectContext: { type: DataTypes.STRING, allowNull: true },
    tags: { type: DataTypes.JSONB, defaultValue: [] },
  },
  {
    timestamps: true,
    indexes: [
      { name: 'studygoal_user_idx', fields: ['user'] },
      { name: 'studygoal_user_status_idx', fields: ['user', 'status'] },
      { name: 'studygoal_user_targetdate_idx', fields: ['user', 'targetDate'] },
    ],
  }
);

module.exports = StudyGoal;
