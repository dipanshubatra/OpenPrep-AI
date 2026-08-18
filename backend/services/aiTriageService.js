const express = require('express');
const router = express.Router();

class AITriageService {
  constructor() {
    this.patients = [
      {
        id: 'pt-101',
        patientName: 'Eleanor Vance',
        age: 54,
        triageCategory: 'ESI Level 1 - Immediate',
        heartRateBPM: 124,
        bloodPressure: '178/110',
        spo2Percent: 89,
        status: 'CRITICAL',
      },
      {
        id: 'pt-102',
        patientName: 'Julian Thorne',
        age: 32,
        triageCategory: 'ESI Level 2 - Emergent',
        heartRateBPM: 102,
        bloodPressure: '135/88',
        spo2Percent: 97,
        status: 'EMERGENT',
      },
    ];
  }

  getTriageQueue() {
    return this.patients;
  }

  evaluateVitals(vitalsData) {
    const { heartRate, bloodPressure, spo2 } = vitalsData;
    let category = 'ESI Level 3 - Urgent';
    if (heartRate > 120 || spo2 < 90) {
      category = 'ESI Level 1 - Immediate';
    } else if (heartRate > 100 || spo2 < 95) {
      category = 'ESI Level 2 - Emergent';
    }
    return { evaluatedCategory: category, timestamp: new Date().toISOString() };
  }
}

const triageService = new AITriageService();

router.get('/triage/patients', (req, res) => {
  res.json({ success: true, data: triageService.getTriageQueue() });
});

router.post('/triage/evaluate', (req, res) => {
  const result = triageService.evaluateVitals(req.body);
  res.json({ success: true, data: result });
});

module.exports = { router, AITriageService };
