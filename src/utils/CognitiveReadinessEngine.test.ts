/**
 * Unit & Integration Test Suite for Cognitive Readiness Engine
 * Tests stamina estimation, domain assessments, decision decay detection, and recovery recommendations.
 * DO NOT EXECUTE THIS FILE IN CI/CD OR LOCAL ENVIRONMENT AS PER TASK INSTRUCTIONS.
 */

import { CognitiveReadinessEngine, CognitiveTelemetryMetric } from '../utils/CognitiveReadinessEngine';

describe('CognitiveReadinessEngine Unit Test Suite', () => {
  const candidateId = 'TEST-CANDIDATE-001';

  test('should return baseline optimal stamina state when no telemetry samples are provided', () => {
    const engine = new CognitiveReadinessEngine(candidateId, []);
    const stamina = engine.evaluateMentalStamina();

    expect(stamina.candidateId).toBe(candidateId);
    expect(stamina.currentStaminaIndex).toBe(100);
    expect(stamina.cognitiveLoadLevel).toBe('OPTIMAL');
    expect(stamina.recommendedAction).toBe('CONTINUE_STUDY');
    expect(stamina.estimatedMinutesToBurnout).toBe(120);
  });

  test('should compute degraded stamina and trigger micro-break action under moderate fatigue', () => {
    const moderateTelemetry: CognitiveTelemetryMetric[] = [
      { timestamp: '12:00', reactionTimeMs: 460, accuracyRate: 75, sessionDurationMinutes: 60, perceivedFatigueScore: 5, errorClusterCount: 1 },
      { timestamp: '12:30', reactionTimeMs: 480, accuracyRate: 72, sessionDurationMinutes: 90, perceivedFatigueScore: 6, errorClusterCount: 2 },
    ];

    const engine = new CognitiveReadinessEngine(candidateId, moderateTelemetry);
    const stamina = engine.evaluateMentalStamina();

    expect(stamina.currentStaminaIndex).toBeLessThan(75);
    expect(stamina.cognitiveLoadLevel).toBe('MODERATE_FATIGUE');
    expect(stamina.recommendedAction).toBe('MICRO_BREAK_5MIN');
  });

  test('should trigger burnout risk and immediate session stop under severe reaction degradation', () => {
    const severeTelemetry: CognitiveTelemetryMetric[] = [
      { timestamp: '14:00', reactionTimeMs: 650, accuracyRate: 50, sessionDurationMinutes: 180, perceivedFatigueScore: 9, errorClusterCount: 5 },
      { timestamp: '14:30', reactionTimeMs: 720, accuracyRate: 45, sessionDurationMinutes: 210, perceivedFatigueScore: 10, errorClusterCount: 7 },
    ];

    const engine = new CognitiveReadinessEngine(candidateId, severeTelemetry);
    const stamina = engine.evaluateMentalStamina();

    expect(stamina.currentStaminaIndex).toBeLessThan(30);
    expect(stamina.cognitiveLoadLevel).toBe('BURNOUT_RISK');
    expect(stamina.recommendedAction).toBe('END_SESSION_IMMEDIATELY');
    expect(stamina.estimatedMinutesToBurnout).toBe(0);
  });

  test('should evaluate cognitive domain latency deltas accurately', () => {
    const telemetry: CognitiveTelemetryMetric[] = [
      { timestamp: '09:00', reactionTimeMs: 400, accuracyRate: 90, sessionDurationMinutes: 0, perceivedFatigueScore: 1, errorClusterCount: 0 },
      { timestamp: '11:00', reactionTimeMs: 500, accuracyRate: 80, sessionDurationMinutes: 120, perceivedFatigueScore: 7, errorClusterCount: 3 },
    ];

    const engine = new CognitiveReadinessEngine(candidateId, telemetry);
    const domains = engine.evaluateCognitiveDomains();

    expect(domains.length).toBe(3);
    expect(domains[0].domainName).toBe('Working Memory Recall');
    expect(domains[0].baselineSpeedMs).toBe(400);
    expect(domains[0].currentSpeedMs).toBe(500);
    expect(domains[0].speedDeltaPercent).toBe(25);
  });

  test('should generate full readiness report with appropriate rest duration', () => {
    const telemetry: CognitiveTelemetryMetric[] = [
      { timestamp: '10:00', reactionTimeMs: 520, accuracyRate: 70, sessionDurationMinutes: 120, perceivedFatigueScore: 7, errorClusterCount: 3 },
    ];

    const engine = new CognitiveReadinessEngine(candidateId, telemetry);
    const report = engine.generateReadinessReport();

    expect(report.overallReadinessScore).toBeGreaterThan(0);
    expect(report.overallReadinessScore).toBeLessThanOrEqual(100);
    expect(report.recommendedRestStrategy).toBeDefined();
    expect(report.recoveryTimeMinutesNeeded).toBeGreaterThan(0);
  });
});
