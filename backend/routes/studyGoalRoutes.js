const express = require('express');
const { create, getAll, getStats, getById, update, complete, remove } = require('../controllers/studyGoalController');
const { protect } = require('../middleware/auth');

const router = express.Router();

/** @swagger tags: [{ name: 'Study Goals', description: 'Personal learning goal tracking with milestones' }] */

router.post('/', protect, create);
router.get('/stats', protect, getStats);
router.get('/', protect, getAll);
router.get('/:id', protect, getById);
router.put('/:id', protect, update);
router.put('/:id/complete', protect, complete);
router.delete('/:id', protect, remove);

module.exports = router;
