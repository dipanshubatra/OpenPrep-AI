const studyGoalService = require('../services/studyGoalService');
const StudyGoal = require('../models/StudyGoal');

/** POST /api/study-goals — Create a new study goal */
exports.create = async (req, res, next) => {
  try {
    const { title, targetDate } = req.body;
    if (!title || !targetDate) return res.status(400).json({ success: false, error: 'title and targetDate are required' });
    const goal = await studyGoalService.createGoal(req.user.id, req.body);
    res.status(201).json({ success: true, data: goal });
  } catch (error) { next(error); }
};

/** GET /api/study-goals — List all goals (paginated) */
exports.getAll = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const { count, rows } = await studyGoalService.getAllGoals(req.user.id, page, limit);
    res.status(200).json({ success: true, totalItems: count, totalPages: Math.ceil(count / limit), currentPage: page, data: rows });
  } catch (error) { next(error); }
};

/** GET /api/study-goals/stats — Get summary stats */
exports.getStats = async (req, res, next) => {
  try {
    const stats = await studyGoalService.getGoalStats(req.user.id);
    res.status(200).json({ success: true, data: stats });
  } catch (error) { next(error); }
};

/** GET /api/study-goals/:id — Get a single goal with AI insights */
exports.getById = async (req, res, next) => {
  try {
    const goal = await studyGoalService.getGoalWithInsights(req.user.id, req.params.id);
    if (!goal) return res.status(404).json({ success: false, error: 'Goal not found' });
    res.status(200).json({ success: true, data: goal });
  } catch (error) { next(error); }
};

/** PUT /api/study-goals/:id — Update a goal */
exports.update = async (req, res, next) => {
  try {
    const goal = await studyGoalService.updateGoal(req.user.id, req.params.id, req.body);
    if (!goal) return res.status(404).json({ success: false, error: 'Goal not found' });
    res.status(200).json({ success: true, data: goal });
  } catch (error) { next(error); }
};

/** PUT /api/study-goals/:id/complete — Mark a goal as completed */
exports.complete = async (req, res, next) => {
  try {
    const goal = await studyGoalService.updateGoal(req.user.id, req.params.id, { status: 'completed' });
    if (!goal) return res.status(404).json({ success: false, error: 'Goal not found' });
    res.status(200).json({ success: true, data: goal });
  } catch (error) { next(error); }
};

/** DELETE /api/study-goals/:id — Delete a goal */
exports.remove = async (req, res, next) => {
  try {
    const deleted = await studyGoalService.deleteGoal(req.user.id, req.params.id);
    if (!deleted) return res.status(404).json({ success: false, error: 'Goal not found' });
    res.status(200).json({ success: true, message: 'Goal deleted' });
  } catch (error) { next(error); }
};
