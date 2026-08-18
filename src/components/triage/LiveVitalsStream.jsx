import React from 'react';
import { Activity, HeartPulse, CheckCircle2, ShieldAlert, Cpu } from 'lucide-react';

const RECENT_VITAL_READINGS = [
  {
    id: 'vit-1',
    patient: 'Eleanor Vance (Bed 01)',
    ecgRhythm: 'Sinus Tachycardia w/ ST Elevation',
    heartRate: 124,
    spo2: 89,
    status: 'CRITICAL_ALERT',
    timestampAgo: 'Just now',
  },
  {
    id: 'vit-2',
    patient: 'Julian Thorne (Bed 04)',
    ecgRhythm: 'Normal Sinus Rhythm',
    heartRate: 102,
    spo2: 97,
    status: 'EMERGENT',
    timestampAgo: '3 mins ago',
  },
  {
    id: 'vit-3',
    patient: 'Marcus Sterling (Bed 08)',
    ecgRhythm: 'Sinus Bradycardia w/ PVCs',
    heartRate: 88,
    spo2: 92,
    status: 'STABLE_MONITORED',
    timestampAgo: '7 mins ago',
  },
];

export default function LiveVitalsStream() {
  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 md:p-8 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-red-400" /> Live Bio-Vitals Telemetry & ECG Waveform Stream
          </h3>
          <p className="text-slate-400 text-xs mt-1">Real-time bedside patient monitoring, arrhythmia detection algorithms, and automated trauma triage notifications.</p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-red-300 font-semibold font-mono">
          <Cpu className="w-4 h-4 text-red-400" /> Continuous HL7 FHIR Bio-Stream
        </div>
      </div>

      <div className="space-y-4">
        {RECENT_VITAL_READINGS.map((reading) => (
          <div
            key={reading.id}
            className="bg-slate-950/90 border border-slate-800/90 rounded-2xl p-5 hover:border-red-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-red-500/10 text-red-400 text-[11px] font-mono px-2 py-0.5 rounded border border-red-500/20 font-bold">
                  {reading.status}
                </span>
                <span className="text-slate-500 text-xs font-mono">{reading.timestampAgo}</span>
              </div>
              <h4 className="text-base font-bold text-slate-100">{reading.patient}</h4>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                ECG: <span className="text-red-300 font-semibold">{reading.ecgRhythm}</span> • HR: <span className="text-white font-bold">{reading.heartRate} BPM</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-cyan-400 font-mono font-extrabold text-sm bg-cyan-500/10 px-3 py-1 rounded-xl border border-cyan-500/20">
                SpO2: {reading.spo2}%
              </div>
              <div className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Waveform Locked
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
