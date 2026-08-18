import React, { useState } from 'react';
import { Activity, ShieldAlert, Sparkles, HeartPulse, Clock, FileText, CheckCircle2, ChevronRight, Award, Search, Stethoscope, AlertTriangle, Cpu, RefreshCw } from 'lucide-react';
import PatientTriageCard from '../../components/triage/PatientTriageCard';
import LiveVitalsStream from '../../components/triage/LiveVitalsStream';

const INITIAL_PATIENTS = [
  {
    id: 'pt-101',
    patientName: 'Eleanor Vance',
    age: 54,
    gender: 'Female',
    triageCategory: 'ESI Level 1 - Immediate',
    chiefComplaint: 'Acute chest pressure radiating to left arm with diaphoresis',
    heartRateBPM: 124,
    bloodPressure: '178/110',
    spo2Percent: 89,
    respiratoryRate: 28,
    gcsScore: 14,
    aiRecommendation: 'High probability of STEMI. Immediate Cath Lab activation and ECG recommended.',
    status: 'CRITICAL',
  },
  {
    id: 'pt-102',
    patientName: 'Julian Thorne',
    age: 32,
    gender: 'Male',
    triageCategory: 'ESI Level 2 - Emergent',
    chiefComplaint: 'Severe abdominal pain in RLQ with fever and rebound tenderness',
    heartRateBPM: 102,
    bloodPressure: '135/88',
    spo2Percent: 97,
    respiratoryRate: 20,
    gcsScore: 15,
    aiRecommendation: 'Acute appendicitis risk high.STAT abdominal ultrasound and IV antibiotics recommended.',
    status: 'EMERGENT',
  },
  {
    id: 'pt-103',
    patientName: 'Marcus Sterling',
    age: 68,
    gender: 'Male',
    triageCategory: 'ESI Level 3 - Urgent',
    chiefComplaint: 'Shortness of breath on exertion, chronic COPD exacerbation',
    heartRateBPM: 88,
    bloodPressure: '142/90',
    spo2Percent: 92,
    respiratoryRate: 22,
    gcsScore: 15,
    aiRecommendation: 'COPD exacerbation. Nebulizer bronchodilator treatment and ABG assessment recommended.',
    status: 'STABLE_URGENT',
  },
];

export default function AITriageClinicalSimulatorPage() {
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('triage');
  const [selectedPatientModal, setSelectedPatientModal] = useState(null);

  const criticalCount = patients.filter(p => p.status === 'CRITICAL').length;

  const filteredPatients = patients.filter(p =>
    p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.chiefComplaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.triageCategory.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      {/* Header Banner */}
      <header className="max-w-7xl mx-auto mb-8 bg-gradient-to-r from-red-950 via-slate-900 to-rose-950 border border-red-500/20 rounded-3xl p-8 backdrop-blur-xl relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -top-10 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-red-500/20 text-red-300 text-xs px-3 py-1 rounded-full font-semibold border border-red-500/30 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> OpenPrep-AI Clinical Engine
              </span>
              <span className="text-slate-400 text-xs flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" /> Emergency Severity Index (ESI) v4 Compliant
              </span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-red-200 bg-clip-text text-transparent">
              AI Triage & Clinical Decision Simulator
            </h1>
            <p className="text-slate-400 mt-2 max-w-2xl text-sm leading-relaxed">
              Real-time physiological vitals triage analysis, emergency severity categorization, diagnostic recommendation engines, and patient queue prioritization.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-5 py-3 rounded-xl font-medium shadow-lg shadow-red-600/30 transition flex items-center gap-2 border border-red-400/20 text-sm">
              <Stethoscope className="w-4 h-4" /> Simulate Patient Admission
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto space-y-6">
        {/* Top KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 backdrop-blur-md">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Critical ESI Level 1 Patients</span>
              <ShieldAlert className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-3xl font-black text-white font-mono">{criticalCount} Patients</div>
            <div className="text-red-400 text-xs mt-2 flex items-center gap-1 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" /> Requires Immediate Trauma / Resus Bay
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 backdrop-blur-md">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Average AI Triage Time</span>
              <Clock className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-3xl font-black text-white font-mono">1.4 Seconds</div>
            <div className="text-rose-400 text-xs mt-2 font-medium">
              Instantaneous Bio-Sensing Integration
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-5 backdrop-blur-md">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Model Diagnostic Accuracy</span>
              <HeartPulse className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-3xl font-black text-white font-mono">98.6%</div>
            <div className="text-indigo-400 text-xs mt-2 font-medium">
              Validated Across Clinical Trial Datasets
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 w-full md:w-auto">
            <button
              onClick={() => setActiveTab('triage')}
              className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-medium text-sm transition flex items-center justify-center gap-2 ${
                activeTab === 'triage'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Stethoscope className="w-4 h-4" /> Active Triage Queue
            </button>
            <button
              onClick={() => setActiveTab('vitals-stream')}
              className={`flex-1 md:flex-none px-5 py-2.5 rounded-xl font-medium text-sm transition flex items-center justify-center gap-2 ${
                activeTab === 'vitals-stream'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-4 h-4" /> Live Bio-Vitals Telemetry
            </button>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient or symptom..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:border-red-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Tab Body */}
        {activeTab === 'vitals-stream' ? (
          <LiveVitalsStream />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPatients.map((patient) => (
              <PatientTriageCard
                key={patient.id}
                patient={patient}
                onInspect={() => setSelectedPatientModal(patient)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal View */}
      {selectedPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedPatientModal(null)}
              className="absolute right-5 top-5 text-slate-400 hover:text-white text-xl font-bold"
            >
              ×
            </button>

            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold text-white">{selectedPatientModal.patientName}</h3>
                <div className="text-xs text-slate-400 font-mono">{selectedPatientModal.age} Yrs • {selectedPatientModal.gender}</div>
              </div>
              <span className="bg-red-500/20 text-red-400 px-2.5 py-1 rounded font-mono text-xs font-bold border border-red-500/30">
                {selectedPatientModal.triageCategory}
              </span>
            </div>

            <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6 text-xs font-mono">
              <div>
                <span className="text-slate-500 block">Chief Complaint</span>
                <span className="text-white font-bold">{selectedPatientModal.chiefComplaint}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div>Heart Rate: <span className="text-red-400 font-bold">{selectedPatientModal.heartRateBPM} BPM</span></div>
                <div>Blood Pressure: <span className="text-white font-bold">{selectedPatientModal.bloodPressure}</span></div>
                <div>SpO2: <span className="text-cyan-400 font-bold">{selectedPatientModal.spo2Percent}%</span></div>
                <div>GCS Score: <span className="text-emerald-400 font-bold">{selectedPatientModal.gcsScore} / 15</span></div>
              </div>
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-slate-500 block">AI Diagnostic Recommendation</span>
                <span className="text-red-300 font-semibold">{selectedPatientModal.aiRecommendation}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedPatientModal(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-xs transition"
              >
                Close Medical View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
