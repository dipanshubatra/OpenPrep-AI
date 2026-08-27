const request = require('supertest');
const app = require('../server');

let authToken;
let goalId;

beforeAll(async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Goal Tester', email: `goal-test-${Date.now()}@example.com`, password: 'TestPass123!',
  });
  authToken = res.body.token || res.body.data?.token;
});

describe('StudyGoals API', () => {
  it('POST /api/study-goals returns 400 without required fields', async () => {
    const res = await request(app).post('/api/study-goals')
      .set('Authorization', `Bearer ${authToken}`).send({});
    expect(res.status).toBe(400);
  });

  it('POST /api/study-goals creates a goal', async () => {
    const res = await request(app).post('/api/study-goals')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Score 90% in Physics', targetDate: '2026-12-31', goalType: 'score_target', targetValue: 90, unit: '%' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    goalId = res.body.data.id;
  });

  it('GET /api/study-goals returns paginated list', async () => {
    const res = await request(app).get('/api/study-goals').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/study-goals/stats returns stats', async () => {
    const res = await request(app).get('/api/study-goals/stats').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('active');
  });

  it('GET /api/study-goals/:id returns goal with insights', async () => {
    const res = await request(app).get(`/api/study-goals/${goalId}`).set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('milestones');
    expect(res.body.data).toHaveProperty('aiInsights');
  });

  it('PUT /api/study-goals/:id updates a goal', async () => {
    const res = await request(app).put(`/api/study-goals/${goalId}`)
      .set('Authorization', `Bearer ${authToken}`).send({ title: 'Updated Goal Title' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated Goal Title');
  });

  it('PUT /api/study-goals/:id/complete marks goal as completed', async () => {
    const res = await request(app).put(`/api/study-goals/${goalId}/complete`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('completed');
  });

  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/study-goals');
    expect(res.status).toBe(401);
  });
});
