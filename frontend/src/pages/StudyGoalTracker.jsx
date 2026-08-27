import React, { useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const GOAL_ICONS = { score_target: '🎯', topic_mastery: '📚', study_hours: '⏱️', quiz_count: '📝', custom: '⭐' };
const PRIORITY_BADGES = { high: 'bg-red-100 text-red-800', medium: 'bg-yellow-100 text-yellow-800', low: 'bg-green-100 text-green-800' };
const LIKELIHOOD_LABELS = { achieved: '✅ Achieved', on_track: '🟢 On Track', needs_push: '🟡 Needs Push', at_risk: '🔴 At Risk' };

const StudyGoalTracker = () => {
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('goals');
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', goalType: 'score_target', targetValue: 100, unit: '%', targetDate: '', priority: 'medium', tags: [] });
  const [tagInput, setTagInput] = useState('');

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try { const res = await API.get('/study-goals'); if (res.data.success) setGoals(res.data.data); }
    catch (err) { setError(err.response?.data?.error || 'Failed to load goals'); }
    finally { setLoading(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try { const res = await API.get('/study-goals/stats'); if (res.data.success) setStats(res.data.data); } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => { fetchGoals(); fetchStats(); }, [fetchGoals, fetchStats]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.targetDate) return;
    try {
      const res = await API.post('/study-goals', form);
      if (res.data.success) { setGoals((prev) => [res.data.data, ...prev]); setShowForm(false); setForm({ title: '', description: '', goalType: 'score_target', targetValue: 100, unit: '%', targetDate: '', priority: 'medium', tags: [] }); fetchStats(); }
    } catch (err) { setError(err.response?.data?.error || 'Failed to create goal'); }
  };

  const handleSelectGoal = async (goalId) => {
    try { const res = await API.get(`/study-goals/${goalId}`); if (res.data.success) { setSelectedGoal(res.data.data); setActiveTab('detail'); } } catch (e) { /* ignore */ }
  };

  const handleComplete = async (goalId) => {
    try { const res = await API.put(`/study-goals/${goalId}/complete`); if (res.data.success) { setGoals((prev) => prev.map((g) => g.id === goalId ? { ...g, status: 'completed' } : g)); setSelectedGoal((prev) => prev?.id === goalId ? { ...prev, status: 'completed' } : prev); fetchStats(); } } catch (e) { /* ignore */ }
  };

  const handleDelete = async (goalId) => {
    try { await API.delete(`/study-goals/${goalId}`); setGoals((prev) => prev.filter((g) => g.id !== goalId)); setSelectedGoal(null); setActiveTab('goals'); fetchStats(); } catch (e) { /* ignore */ }
  };

  const addTag = () => { if (tagInput.trim()) { setForm((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] })); setTagInput(''); } };
  const removeTag = (idx) => setForm((prev) => ({ ...prev, tags: prev.tags.filter((_, i) => i !== idx) }));

  if (loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto mb-4" /><p className="text-gray-600 dark:text-gray-400">Loading goals...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">🎯 Study Goal Tracker</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Set personal learning goals with milestones and AI-powered insights</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg shadow transition-all">
            {showForm ? '✕ Cancel' : '+ New Goal'}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700 text-sm">{error}</div>}

        {/* Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 text-center">
              <div className="text-2xl font-bold text-violet-600">{stats.total}</div><p className="text-xs text-gray-500">Total Goals</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.active}</div><p className="text-xs text-gray-500">Active</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div><p className="text-xs text-gray-500">Completed</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 text-center">
              <div className="text-2xl font-bold text-amber-600">{stats.expiringThisWeek}</div><p className="text-xs text-gray-500">Expiring This Week</p>
            </div>
          </div>
        )}

        {/* Create Form */}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Goal</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Goal title (e.g. Score 90% in Physics)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm" required />
              <select value={form.goalType} onChange={(e) => setForm({ ...form, goalType: e.target.value, unit: e.target.value === 'score_target' ? '%' : e.target.value === 'study_hours' ? 'hours' : e.target.value === 'quiz_count' ? 'quizzes' : '' })}
                className="px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm">
                <option value="score_target">Score Target</option>
                <option value="topic_mastery">Topic Mastery</option>
                <option value="study_hours">Study Hours</option>
                <option value="quiz_count">Quiz Count</option>
                <option value="custom">Custom</option>
              </select>
              <div className="flex gap-2">
                <input type="number" placeholder="Target value" value={form.targetValue} onChange={(e) => setForm({ ...form, targetValue: parseFloat(e.target.value) || 0 })}
                  className="flex-1 px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm" />
                <input type="text" placeholder="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-24 px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm" />
              </div>
              <input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm" required />
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm">
                <option value="high">High Priority</option><option value="medium">Medium</option><option value="low">Low</option>
              </select>
              <input type="text" placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm md:col-span-2" />
              <div className="md:col-span-2 flex gap-2 items-center">
                <input type="text" placeholder="Add tag" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white text-sm" />
                <button type="button" onClick={addTag} className="px-3 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg text-sm">Add</button>
                <div className="flex gap-1 flex-wrap">{form.tags.map((t, i) => (
                  <span key={i} className="px-2 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs rounded-full">{t} <button onClick={() => removeTag(i)} className="ml-1">×</button></span>
                ))}</div>
              </div>
            </div>
            <button type="submit" className="mt-4 px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg transition-all">Create Goal</button>
          </form>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-200 dark:bg-gray-700 rounded-xl p-1">
          {['goals', 'completed'].map((tab) => (
            <button key={tab} onClick={() => { setActiveTab(tab); setSelectedGoal(null); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab || (activeTab === 'detail' && tab === 'goals') ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
          ))}
        </div>

        {/* Goals List */}
        {(activeTab === 'goals' || activeTab === 'completed') && (
          <div className="space-y-4">
            {goals.filter((g) => activeTab === 'completed' ? g.status === 'completed' : g.status !== 'completed').length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border p-12 text-center">
                <div className="text-5xl mb-4">🎯</div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {activeTab === 'completed' ? 'No Completed Goals Yet' : 'No Active Goals'}</h2>
                <p className="text-gray-500 dark:text-gray-400">{activeTab === 'completed' ? 'Complete your first goal to see it here.' : 'Set your first learning goal to start tracking progress!'}</p>
              </div>
            ) : goals.filter((g) => activeTab === 'completed' ? g.status === 'completed' : g.status !== 'completed').map((goal) => (
              <div key={goal.id} onClick={() => handleSelectGoal(goal.id)}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 cursor-pointer hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <span className="text-2xl">{GOAL_ICONS[goal.goalType] || '⭐'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{goal.title}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${PRIORITY_BADGES[goal.priority]}`}>{goal.priority}</span>
                      {goal.status === 'completed' && <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800">Done</span>}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>Target: {goal.targetValue} {goal.unit}</span>
                      <span>📅 {goal.targetDate}</span>
                      {goal.tags?.length > 0 && <span>🏷️ {goal.tags.join(', ')}</span>}
                    </div>
                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span><span>{goal.completionPct || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-violet-600 h-2 rounded-full transition-all" style={{ width: `${Math.min(100, goal.completionPct || 0)}%` }} />
                      </div>
                    </div>
                    {/* Milestones preview */}
                    {goal.milestones?.length > 0 && (
                      <div className="mt-2 flex gap-1">{goal.milestones.map((m) => (
                        <div key={m.id} className={`w-3 h-3 rounded-full ${m.completed ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`} title={m.label} />
                      ))}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail View */}
        {activeTab === 'detail' && selectedGoal && (
          <div className="space-y-6">
            <button onClick={() => setActiveTab('goals')} className="text-sm text-violet-600 hover:text-violet-800">← Back to goals</button>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedGoal.title}</h2>
                  <p className="text-gray-500 text-sm mt-1">{selectedGoal.description || 'No description'}</p>
                </div>
                <div className="flex gap-2">
                  {selectedGoal.status === 'active' && (
                    <button onClick={() => handleComplete(selectedGoal.id)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg">✅ Mark Complete</button>
                  )}
                  <button onClick={() => handleDelete(selectedGoal.id)} className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded-lg">🗑️ Delete</button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="text-xl font-bold text-violet-600">{selectedGoal.currentValue} {selectedGoal.unit}</div>
                  <p className="text-xs text-gray-500">Current</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="text-xl font-bold text-blue-600">{selectedGoal.targetValue} {selectedGoal.unit}</div>
                  <p className="text-xs text-gray-500">Target</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="text-xl font-bold text-green-600">{selectedGoal.completionPct}%</div>
                  <p className="text-xs text-gray-500">Progress</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="text-xl font-bold text-amber-600">{selectedGoal.aiInsights?.daysLeft ?? '?'}</div>
                  <p className="text-xs text-gray-500">Days Left</p>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-violet-500 to-purple-600 h-3 rounded-full transition-all" style={{ width: `${Math.min(100, selectedGoal.completionPct || 0)}%` }} />
                </div>
              </div>
              {/* Milestones */}
              {selectedGoal.milestones?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">🏁 Milestones</h3>
                  <div className="space-y-2">{selectedGoal.milestones.map((m) => (
                    <div key={m.id} className={`flex items-center gap-3 p-3 rounded-lg ${m.completed ? 'bg-green-50 dark:bg-green-900/20' : 'bg-gray-50 dark:bg-gray-700/50'}`}>
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${m.completed ? 'bg-green-500 text-white' : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'}`}>{m.completed ? '✓' : m.targetPct}</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{m.label}</span>
                      <span className="text-xs text-gray-400 ml-auto">{m.dueDate}</span>
                    </div>
                  ))}</div>
                </div>
              )}
              {/* AI Insights */}
              {selectedGoal.aiInsights && (
                <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-violet-200 dark:border-violet-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">🤖 AI Insights</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">{LIKELIHOOD_LABELS[selectedGoal.aiInsights.likelihood]?.split(' ')[0]}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{LIKELIHOOD_LABELS[selectedGoal.aiInsights.likelihood]?.split(' ').slice(1).join(' ')}</span>
                  </div>
                  {selectedGoal.aiInsights.dailyRateNeeded > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Daily rate needed: {selectedGoal.aiInsights.dailyRateNeeded} {selectedGoal.unit}/day</p>
                  )}
                  <div className="space-y-2">{selectedGoal.aiInsights.recommendations?.map((r, i) => (
                    <p key={i} className="text-sm text-gray-700 dark:text-gray-300">• {r}</p>
                  ))}</div>
                  <p className="mt-3 text-sm text-violet-700 dark:text-violet-300 font-medium italic">{selectedGoal.aiInsights.motivationalMessage}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyGoalTracker;
