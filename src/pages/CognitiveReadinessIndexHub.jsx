/**
 * Cognitive Readiness Index & Biometric Study Stamina Command Center Hub
 * Interactive dashboard for real-time mental fatigue monitoring, reaction speed telemetry,
 * focus retention tracking, and burnout risk prevention recommendations.
 */

import React, { useState } from 'react';
import {
  CognitiveReadinessEngine,
  CognitiveTelemetryMetric,
  CognitiveReadinessReport,
} from '../../utils/CognitiveReadinessEngine';

const INITIAL_TELEMETRY_SAMPLES: CognitiveTelemetryMetric[] = [
  { timestamp: '10:00 AM', reactionTimeMs: 380, accuracyRate: 92, sessionDurationMinutes: 15, perceivedFatigueScore: 2, blinkRatePerMin: 18, errorClusterCount: 0 },
  { timestamp: '10:30 AM', reactionTimeMs: 405, accuracyRate: 88, sessionDurationMinutes: 45, perceivedFatigueScore: 3, blinkRatePerMin: 20, errorClusterCount: 1 },
  { timestamp: '11:00 AM', reactionTimeMs: 445, accuracyRate: 82, sessionDurationMinutes: 75, perceivedFatigueScore: 5, blinkRatePerMin: 24, errorClusterCount: 2 },
  { timestamp: '11:30 AM', reactionTimeMs: 510, accuracyRate: 74, sessionDurationMinutes: 105, perceivedFatigueScore: 7, blinkRatePerMin: 29, errorClusterCount: 4 },
];

export default function CognitiveReadinessIndexHub() {
  const [telemetry, setTelemetry] = useState<CognitiveTelemetryMetric[]>(INITIAL_TELEMETRY_SAMPLES);
  const [candidateId] = useState<string>('CAND-USMLE-8891');
  const [newReactionMs, setNewReactionMs] = useState<number>(550);
  const [newAccuracy, setNewAccuracy] = useState<number>(70);
  const [newFatigue, setNewFatigue] = useState<number>(8);

  const engine = new CognitiveReadinessEngine(candidateId, telemetry);
  const report: CognitiveReadinessReport = engine.generateReadinessReport();
  const { staminaState, domainDiagnostics } = report;

  const handleAddTelemetry = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const lastMinutes = telemetry.length > 0 ? telemetry[telemetry.length - 1].sessionDurationMinutes + 25 : 25;

    const sample: CognitiveTelemetryMetric = {
      timestamp: timeStr,
      reactionTimeMs: Number(newReactionMs),
      accuracyRate: Number(newAccuracy),
      sessionDurationMinutes: lastMinutes,
      perceivedFatigueScore: Number(newFatigue),
      blinkRatePerMin: Math.round(18 + (newFatigue * 1.5)),
      errorClusterCount: newAccuracy < 75 ? 3 : 1,
    };

    setTelemetry(prev => [...prev, sample]);
  };

  const handleResetTelemetry = () => {
    setTelemetry(INITIAL_TELEMETRY_SAMPLES);
  };

  const getLoadBadgeColor = (load: string) => {
    switch (load) {
      case 'OPTIMAL': return { bg: '#DCFCE7', text: '#15803D', border: '#86EFAC' };
      case 'MODERATE_FATIGUE': return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'HIGH_EXHAUSTION': return { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' };
      case 'BURNOUT_RISK': return { bg: '#FEE2E2', text: '#B91C1C', border: '#FCA5A5' };
      default: return { bg: '#F3F4F6', text: '#374151', border: '#E5E7EB' };
    }
  };

  const badgeStyle = getLoadBadgeColor(staminaState.cognitiveLoadLevel);

  return (
    <div style={{ padding: '28px', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', backgroundColor: '#F8FAFC', minHeight: '100vh', color: '#0F172A' }}>
      {/* Header Banner */}
      <header style={{ marginBottom: '28px', borderBottom: '2px solid #E2E8F0', paddingBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{ color: '#1E3A8A', margin: 0, fontSize: '1.8rem', fontWeight: 800 }}>
              🧠 Cognitive Readiness Index & Biometric Stamina Hub
            </h1>
            <span style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text, border: `1px solid ${badgeStyle.border}`, padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700 }}>
              {staminaState.cognitiveLoadLevel.replace('_', ' ')}
            </span>
          </div>
          <p style={{ color: '#64748B', marginTop: '6px', fontSize: '0.95rem', margin: '6px 0 0 0' }}>
            Real-time biometric decision fatigue telemetry, reaction latency analysis, and burn-out mitigation strategies for high-stakes test prep.
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: '#64748B', display: 'block' }}>Candidate ID: <strong>{candidateId}</strong></span>
          <button
            onClick={handleResetTelemetry}
            style={{ marginTop: '8px', padding: '6px 14px', background: '#E2E8F0', color: '#334155', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
          >
            🔄 Reset Telemetry Simulation
          </button>
        </div>
      </header>

      {/* Primary Key Performance Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        <div style={{ background: '#FFF', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)', borderLeft: '5px solid #2563EB' }}>
          <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Overall Readiness Score</span>
          <h2 style={{ color: '#2563EB', margin: '8px 0 4px 0', fontSize: '2.2rem', fontWeight: 800 }}>{report.overallReadinessScore} / 100</h2>
          <small style={{ color: '#64748B' }}>Composite stamina & accuracy index</small>
        </div>

        <div style={{ background: '#FFF', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)', borderLeft: '5px solid #16A34A' }}>
          <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Mental Stamina Index</span>
          <h2 style={{ color: '#16A34A', margin: '8px 0 4px 0', fontSize: '2.2rem', fontWeight: 800 }}>{staminaState.currentStaminaIndex}%</h2>
          <small style={{ color: '#64748B' }}>Est. {staminaState.estimatedMinutesToBurnout} mins of focus remaining</small>
        </div>

        <div style={{ background: '#FFF', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)', borderLeft: '5px solid #D97706' }}>
          <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Focus Retention Score</span>
          <h2 style={{ color: '#D97706', margin: '8px 0 4px 0', fontSize: '2.2rem', fontWeight: 800 }}>{staminaState.focusRetentionScore} pts</h2>
          <small style={{ color: '#64748B' }}>Reaction speed stability metric</small>
        </div>

        <div style={{ background: '#FFF', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)', borderLeft: '5px solid #9333EA' }}>
          <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Recommended Recovery</span>
          <h2 style={{ color: '#9333EA', margin: '8px 0 4px 0', fontSize: '2.2rem', fontWeight: 800 }}>{report.recoveryTimeMinutesNeeded} mins</h2>
          <small style={{ color: '#64748B' }}>Optimal rest window length</small>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', marginBottom: '28px' }}>
        {/* Recommendation & Strategy Panel */}
        <div style={{ background: '#FFF', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#1E293B', fontSize: '1.2rem', fontWeight: 700 }}>
            🛡️ Rest & Recovery Protocol Recommendation
          </h3>
          <div style={{ background: '#F1F5F9', padding: '16px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #3B82F6' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1E40AF', display: 'block', marginBottom: '4px' }}>
              Action Required: {staminaState.recommendedAction.replace(/_/g, ' ')}
            </span>
            <p style={{ margin: 0, color: '#334155', fontSize: '0.95rem', lineHeight: '1.5' }}>
              {report.recommendedRestStrategy}
            </p>
          </div>

          <h4 style={{ margin: '0 0 12px 0', color: '#334155', fontSize: '1rem', fontWeight: 600 }}>
            ⚡ Cognitive Domain Degradation Breakdown
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {domainDiagnostics.map((domain, idx) => (
              <div key={idx} style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9rem', display: 'block' }}>{domain.domainName}</span>
                  <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                    Baseline: {domain.baselineSpeedMs}ms | Current: {domain.currentSpeedMs}ms
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: domain.speedDeltaPercent > 5 ? '#DC2626' : '#16A34A' }}>
                    {domain.speedDeltaPercent > 0 ? `+${domain.speedDeltaPercent}% latency` : `${domain.speedDeltaPercent}% latency`}
                  </span>
                  <span style={{ fontSize: '0.75rem', display: 'block', color: domain.accuracyTrend === 'DEGRADED' ? '#DC2626' : '#16A34A' }}>
                    Trend: {domain.accuracyTrend}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Telemetry Input & Simulation Form */}
        <div style={{ background: '#FFF', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#1E293B', fontSize: '1.2rem', fontWeight: 700 }}>
            ⏱️ Log Real-Time Cognitive Telemetry Sample
          </h3>
          <form onSubmit={handleAddTelemetry} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Reaction Speed Latency (ms): <strong>{newReactionMs} ms</strong>
              </label>
              <input
                type="range"
                min="300"
                max="800"
                step="10"
                value={newReactionMs}
                onChange={(e) => setNewReactionMs(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Session Accuracy Rate (%): <strong>{newAccuracy}%</strong>
              </label>
              <input
                type="range"
                min="40"
                max="100"
                step="1"
                value={newAccuracy}
                onChange={(e) => setNewAccuracy(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Perceived Fatigue Rating (1-10): <strong>{newFatigue} / 10</strong>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={newFatigue}
                onChange={(e) => setNewFatigue(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <button
              type="submit"
              style={{
                marginTop: '8px',
                padding: '12px',
                background: '#2563EB',
                color: '#FFF',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'background 0.2s ease',
              }}
            >
              📥 Push Telemetry Sample
            </button>
          </form>
        </div>
      </div>

      {/* Historical Telemetry Logs Table */}
      <div style={{ background: '#FFF', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
        <h3 style={{ margin: '0 0 16px 0', color: '#1E293B', fontSize: '1.2rem', fontWeight: 700 }}>
          📊 Active Session Biometric Telemetry Stream
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #E2E8F0', color: '#475569', background: '#F8FAFC' }}>
                <th style={{ padding: '12px' }}>Timestamp</th>
                <th style={{ padding: '12px' }}>Duration (mins)</th>
                <th style={{ padding: '12px' }}>Reaction Speed</th>
                <th style={{ padding: '12px' }}>Accuracy Rate</th>
                <th style={{ padding: '12px' }}>Perceived Fatigue</th>
                <th style={{ padding: '12px' }}>Est. Blink Rate</th>
                <th style={{ padding: '12px' }}>Error Clusters</th>
              </tr>
            </thead>
            <tbody>
              {telemetry.map((t, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '12px', fontWeight: 600, color: '#1E293B' }}>{t.timestamp}</td>
                  <td style={{ padding: '12px', color: '#64748B' }}>{t.sessionDurationMinutes} m</td>
                  <td style={{ padding: '12px', fontWeight: 600, color: t.reactionTimeMs > 450 ? '#DC2626' : '#16A34A' }}>
                    {t.reactionTimeMs} ms
                  </td>
                  <td style={{ padding: '12px', fontWeight: 600, color: t.accuracyRate < 80 ? '#DC2626' : '#16A34A' }}>
                    {t.accuracyRate}%
                  </td>
                  <td style={{ padding: '12px', color: '#64748B' }}>{t.perceivedFatigueScore} / 10</td>
                  <td style={{ padding: '12px', color: '#64748B' }}>{t.blinkRatePerMin} / min</td>
                  <td style={{ padding: '12px', color: t.errorClusterCount > 2 ? '#DC2626' : '#64748B' }}>
                    {t.errorClusterCount} errors
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
