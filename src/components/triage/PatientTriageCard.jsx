import React from 'react';
import { HeartPulse, ArrowRight, Activity, ShieldAlert, Cpu } from 'lucide-react';

export default function PatientTriageCard({ patient, onInspect }) {
  return (
    <div className="bg-slate-900/90 border border-slate-800 hover:border-red-500/50 rounded-2xl p-6 shadow-xl transition-all duration-300 hover:shadow-red-500/10 flex flex-col justify-between group">
      <div>
        {/* Header Patient Name & Category */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-red-300 transition">
              {patient.patientName}
            </h3>
            <p className="text-xs text-slate-400 font-medium">{patient.age} Yrs • {patient.gender}</p>
          </div>

          <span className="bg-red-500/10 text-red-400 border border-red-500/30 text-xs px-2.5 py-1 rounded-lg font-mono font-semibold">
            {patient.triageCategory}
          </span>
        </div>

        {/* Chief Complaint Box */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 mb-4 font-mono">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Chief Complaint</div>
          <div className="text-sm font-bold text-white line-clamp-2">
            "{patient.chiefComplaint}"
          </div>
          <div className="text-[11px] text-rose-300 mt-2 font-medium">
            AI Triage: {patient.aiRecommendation.substring(0, 70)}...
          </div>
        </div>

        {/* Vital Signs Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-5 bg-slate-900 p-2.5 rounded-xl border border-slate-800/60">
          <div className="text-slate-400">HR: <span className="text-red-400 font-bold">{patient.heartRateBPM} BPM</span></div>
          <div className="text-slate-400">BP: <span className="text-white font-bold">{patient.bloodPressure}</span></div>
          <div className="text-slate-400">SpO2: <span className="text-cyan-400 font-bold">{patient.spo2Percent}%</span></div>
          <div className="text-slate-400">GCS: <span className="text-emerald-400 font-bold">{patient.gcsScore}/15</span></div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <span className="text-[11px] text-slate-500 font-mono">ESI Severity Category: Level 1-3</span>
        <button
          onClick={onInspect}
          className="bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-red-500/30 transition flex items-center gap-1"
        >
          <span>Full Clinical Card</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
