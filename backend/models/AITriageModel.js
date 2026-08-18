class AITriageModel {
  constructor(patientData = {}) {
    this.patientId = patientData.patientId || `pt_${Math.random().toString(36).substr(2, 9)}`;
    this.patientName = patientData.patientName || 'Anonymous Patient';
    this.age = patientData.age || 40;
    this.gender = patientData.gender || 'Unspecified';
    this.chiefComplaint = patientData.chiefComplaint || 'General discomfort';
    this.esiLevel = patientData.esiLevel || 3;
    this.heartRate = patientData.heartRate || 80;
    this.spo2 = patientData.spo2 || 98;
    this.gcsScore = patientData.gcsScore || 15;
    this.isCritical = this.esiLevel === 1;
    this.createdAt = patientData.createdAt || new Date().toISOString();
  }

  toJSON() {
    return {
      patientId: this.patientId,
      patientName: this.patientName,
      age: this.age,
      gender: this.gender,
      chiefComplaint: this.chiefComplaint,
      esiLevel: this.esiLevel,
      heartRate: this.heartRate,
      spo2: this.spo2,
      gcsScore: this.gcsScore,
      isCritical: this.isCritical,
      createdAt: this.createdAt,
    };
  }
}

module.exports = AITriageModel;
