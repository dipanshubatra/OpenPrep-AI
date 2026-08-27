const { Op } = require('sequelize');
const StudyGoal = require('../models/StudyGoal');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const Subject = require('../models/Subject');
const StudyPlan = require('../models/StudyPlan');

/** Compute progress percentage and generate milestones for a goal. */
function computeMilestones(targetDate, targetValue) {
  const start = new Date();
  const end = new Date(targetDate);
  const totalDays = Math.max(1, Math.ceil((end - start) / 86400000));
  const checkpoints = Math.min(10, Math.max(3, totalDays));
  const milestones = [];
  for (let i = 1; i <= checkpoints; i++) {
    const pct = Math.round((i / checkpoints) * 100);
    const dayOffset = Math.round((i / checkpoints) * totalDays);
    const dueDate = new Date(start.getTime() + dayOffset * 86400000);
    milestones.push({
      id: `ms_${Date.now()}_${i}`,
      label: `Checkpoint ${i} (${pct}%)`,
      targetPct: pct,
      dueDate: dueDate.toISOString().split('T')[0],
      completed: false,
      completedAt: null,
    });
  }
  return milestones;
}

/** Compute current progress for a goal by querying relevant data. */
async function computeProgress(userId, goal) {
  if (goal.goalType === 'score_target') {
    const subjects = await Subject.findAll({ where: { user: userId } });
    const subjectIds = subjects.map((s) => s.id);
    const quizIds = (await Quiz.findAll({ where: { subject: { [Op.in]: subjectIds.length ? subjectIds : ['0'] } } })).map((q) => q.id);
    const attempts = await QuizAttempt.findAll({
      where: { user: userId, quiz: { [Op.in]: quizIds.length ? quizIds : ['0'] } },
      order: [['createdAt', 'DESC']], limit: 10,
    });
    const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts.length) : 0;
    return { current: avg, pct: Math.min(100, Math.round((avg / goal.targetValue) * 100)) };
  }
  if (goal.goalType === 'quiz_count') {
    const count = await QuizAttempt.count({ where: { user: userId } });
    return { current: count, pct: Math.min(100, Math.round((count / goal.targetValue) * 100)) };
  }
  if (goal.goalType === 'study_hours') {
    const plan = await StudyPlan.findOne({ where: { user: userId, status: 'active' } });
    let hours = 0;
    if (plan?.dailyGoals) {
      const tasks = plan.dailyGoals.flatMap((g) => g.tasks || []);
      const completed = tasks.filter((t) => t.completed);
      hours = Math.round(completed.reduce((s, t) => s + (t.duration || 60), 0) / 60 * 10) / 10;
    }
    return { current: hours, pct: Math.min(100, Math.round((hours / goal.targetValue) * 100)) };
  }
  return { current: goal.currentValue, pct: goal.completionPct };
}

/** Generate AI insights for goal attainment likelihood. */
async function generateInsights(userId, goal) {
  const daysLeft = Math.max(0, Math.ceil((new Date(goal.targetDate) - new Date()) / 86400000));
  const remaining = goal.targetValue - goal.currentValue;
  const dailyRate = daysLeft > 0 ? remaining / daysLeft : remaining;
  const onTrack = goal.completionPct >= (1 - daysLeft / Math.max(1, Math.ceil((new Date(goal.targetDate) - new Date(goal.createdAt || new Date())) / 86400000))) * 100;

  let likelihood = 'on_track';
  if (daysLeft <= 0) likelihood = goal.completionPct >= 100 ? 'achieved' : 'at_risk';
  else if (goal.completionPct >= 80) likelihood = 'on_track';
  else if (goal.completionPct >= 50) likelihood = 'needs_push';
  else likelihood = 'at_risk';

  const recommendations = [];
  if (likelihood === 'at_risk') {
    recommendations.push(`You need ${dailyRate.toFixed(1)} ${goal.unit}/day to reach your target. Consider increasing study time.`);
    recommendations.push('Break the goal into smaller daily chunks to stay motivated.');
  } else if (likelihood === 'needs_push') {
    recommendations.push('You\'re behind pace but achievable. A focused push this week can get you back on track.');
  } else if (likelihood === 'on_track') {
    recommendations.push('Great pace! Maintain your current rhythm to comfortably reach your target.');
  }

  if (daysLeft < 3) {
    recommendations.push('Only a few days left — focus on the most impactful topics.');
  }

  return {
    likelihood,
    daysLeft,
    dailyRateNeeded: dailyRate > 0 ? dailyRate.toFixed(1) : 0,
    onTrack,
    recommendations,
    motivationalMessage: likelihood === 'on_track' || likelihood === 'achieved'
      ? 'You\'re doing amazing — keep the momentum going!'
      : 'Every step counts. Stay consistent and you\'ll get there.',
  };
}

/** Create a new study goal with auto-generated milestones. */
async function createGoal(userId, data) {
  const milestones = computeMilestones(data.targetDate, data.targetValue || 100);
  const goal = await StudyGoal.create({
    user: userId,
    exam: data.examId || null,
    title: data.title,
    description: data.description || '',
    goalType: data.goalType || 'custom',
    targetValue: data.targetValue || 100,
    currentValue: 0,
    unit: data.unit || '',
    targetDate: data.targetDate,
    status: 'active',
    priority: data.priority || 'medium',
    milestones,
    subjectContext: data.subjectContext || null,
    tags: data.tags || [],
  });
  return goal;
}

/** Get all goals for a user with progress recomputed. */
async function getAllGoals(userId, page = 1, limit = 20) {
  const { count, rows } = await StudyGoal.findAndCountAll({
    where: { user: userId },
    order: [['targetDate', 'ASC']],
    limit, offset: (page - 1) * limit,
  });
  // Recompute progress for active goals
  for (const goal of rows) {
    if (goal.status === 'active') {
      const prog = await computeProgress(userId, goal);
      goal.currentValue = prog.current;
      goal.completionPct = prog.pct;
      // Update milestone completion
      goal.milestones = (goal.milestones || []).map((m) => ({
        ...m, completed: m.completed || goal.completionPct >= m.targetPct,
        completedAt: (!m.completed && goal.completionPct >= m.targetPct) ? new Date().toISOString() : m.completedAt,
      }));
      await goal.save();
    }
  }
  return { count, rows };
}

/** Get a single goal with insights. */
async function getGoalWithInsights(userId, goalId) {
  const goal = await StudyGoal.findOne({ where: { id: goalId, user: userId } });
  if (!goal) return null;
  if (goal.status === 'active') {
    const prog = await computeProgress(userId, goal);
    goal.currentValue = prog.current;
    goal.completionPct = prog.pct;
    goal.milestones = (goal.milestones || []).map((m) => ({
      ...m, completed: goal.completionPct >= m.targetPct,
      completedAt: (!m.completed && goal.completionPct >= m.targetPct) ? new Date().toISOString() : m.completedAt,
    }));
    goal.aiInsights = await generateInsights(userId, goal);
    await goal.save();
  }
  return goal;
}

/** Update goal target value, date, or status. */
async function updateGoal(userId, goalId, updates) {
  const goal = await StudyGoal.findOne({ where: { id: goalId, user: userId } });
  if (!goal) return null;
  if (updates.title) goal.title = updates.title;
  if (updates.description) goal.description = updates.description;
  if (updates.targetValue) goal.targetValue = updates.targetValue;
  if (updates.targetDate) {
    goal.targetDate = updates.targetDate;
    goal.milestones = computeMilestones(updates.targetDate, goal.targetValue);
  }
  if (updates.priority) goal.priority = updates.priority;
  if (updates.status) goal.status = updates.status;
  if (updates.tags) goal.tags = updates.tags;
  await goal.save();
  return goal;
}

/** Delete a goal. */
async function deleteGoal(userId, goalId) {
  const goal = await StudyGoal.findOne({ where: { id: goalId, user: userId } });
  if (!goal) return false;
  await goal.destroy();
  return true;
}

/** Get summary stats across all goals. */
async function getGoalStats(userId) {
  const all = await StudyGoal.findAll({ where: { user: userId } });
  const active = all.filter((g) => g.status === 'active');
  const completed = all.filter((g) => g.status === 'completed');
  const avgPct = active.length ? Math.round(active.reduce((s, g) => s + g.completionPct, 0) / active.length) : 0;
  return {
    total: all.length,
    active: active.length,
    completed: completed.length,
    avgProgress: avgPct,
    expiringThisWeek: active.filter((g) => {
      const d = new Date(g.targetDate);
      const now = new Date();
      return d >= now && d <= new Date(now.getTime() + 7 * 86400000);
    }).length,
  };
}

module.exports = { createGoal, getAllGoals, getGoalWithInsights, updateGoal, deleteGoal, getGoalStats, computeMilestones, generateInsights };
