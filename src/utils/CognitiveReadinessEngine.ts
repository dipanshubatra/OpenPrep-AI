/**
 * Cognitive Readiness Index & Biometric Study Stamina Analytics Engine
 * Evaluates mental fatigue, focus retention, decision accuracy decay, and optimal rest interval recommendations
 * for candidates preparing for high-stakes examinations (USMLE, MCAT, Bar Exam).
 */

export interface CognitiveTelemetryMetric {
  timestamp: string;
  reactionTimeMs: number;
  accuracyRate: number;
  sessionDurationMinutes: number;
  perceivedFatigueScore: number; // 1 (fresh) to 10 (exhausted)
  blinkRatePerMin?: number;
  errorClusterCount: number;
}

export interface MentalStaminaState {
  candidateId: string;
  currentStaminaIndex: number; // 0 to 100
  cognitiveLoadLevel: 'OPTIMAL' | 'MODERATE_FATIGUE' | 'HIGH_EXHAUSTION' | 'BURNOUT_RISK';
  focusRetentionScore: number; // 0 to 100
  estimatedMinutesToBurnout: number;
  recommendedAction: 'CONTINUE_STUDY' | 'MICRO_BREAK_5MIN' | 'HYDRATION_REST_15MIN' | 'END_SESSION_IMMEDIATELY';
}

export interface CognitiveDomainAssessment {
  domainName: string;
  baselineSpeedMs: number;
  currentSpeedMs: number;
  speedDeltaPercent: number;
  accuracyTrend: 'STABLE' | 'DEGRADED' | 'IMPROVED';
}

export interface CognitiveReadinessReport {
  overallReadinessScore: number; // 0 - 100
  staminaState: MentalStaminaState;
  domainDiagnostics: CognitiveDomainAssessment[];
  recommendedRestStrategy: string;
  recoveryTimeMinutesNeeded: number;
}

export class CognitiveReadinessEngine {
  private candidateId: string;
  private telemetryHistory: CognitiveTelemetryMetric[];

  constructor(candidateId: string, initialHistory: CognitiveTelemetryMetric[] = []) {
    this.candidateId = candidateId;
    this.telemetryHistory = initialHistory;
  }

  /**
   * Appends new telemetry data point from study session.
   */
  public addTelemetrySample(sample: CognitiveTelemetryMetric): void {
    this.telemetryHistory.push(sample);
  }

  /**
   * Calculates real-time mental stamina score (0-100) based on reaction time decay and error clustering.
   */
  public evaluateMentalStamina(): MentalStaminaState {
    if (this.telemetryHistory.length === 0) {
      return {
        candidateId: this.candidateId,
        currentStaminaIndex: 100,
        cognitiveLoadLevel: 'OPTIMAL',
        focusRetentionScore: 100,
        estimatedMinutesToBurnout: 120,
        recommendedAction: 'CONTINUE_STUDY',
      };
    }

    const recentSamples = this.telemetryHistory.slice(-5);
    const avgReactionMs = recentSamples.reduce((acc, s) => acc + s.reactionTimeMs, 0) / recentSamples.length;
    const avgAccuracy = recentSamples.reduce((acc, s) => acc + s.accuracyRate, 0) / recentSamples.length;
    const avgFatigue = recentSamples.reduce((acc, s) => acc + s.perceivedFatigueScore, 0) / recentSamples.length;

    // Reaction time penalty: baseline standard is 400ms
    const reactionPenalty = Math.max(0, (avgReactionMs - 400) * 0.15);
    // Accuracy penalty: baseline standard is 80%
    const accuracyPenalty = Math.max(0, (80 - avgAccuracy) * 1.25);
    // Self-reported fatigue penalty
    const fatiguePenalty = avgFatigue * 4.0;

    const computedStamina = Math.max(0, Math.min(100, Math.round(100 - (reactionPenalty + accuracyPenalty + fatiguePenalty))));

    let cognitiveLoad: MentalStaminaState['cognitiveLoadLevel'] = 'OPTIMAL';
    let action: MentalStaminaState['recommendedAction'] = 'CONTINUE_STUDY';
    let minutesToBurnout = 90;

    if (computedStamina < 30) {
      cognitiveLoad = 'BURNOUT_RISK';
      action = 'END_SESSION_IMMEDIATELY';
      minutesToBurnout = 0;
    } else if (computedStamina < 55) {
      cognitiveLoad = 'HIGH_EXHAUSTION';
      action = 'HYDRATION_REST_15MIN';
      minutesToBurnout = 15;
    } else if (computedStamina < 75) {
      cognitiveLoad = 'MODERATE_FATIGUE';
      action = 'MICRO_BREAK_5MIN';
      minutesToBurnout = 45;
    }

    const focusRetention = Math.round(Math.max(0, Math.min(100, (avgAccuracy * 0.6) + ((1000 - avgReactionMs) / 1000 * 40))));

    return {
      candidateId: this.candidateId,
      currentStaminaIndex: computedStamina,
      cognitiveLoadLevel: cognitiveLoad,
      focusRetentionScore: focusRetention,
      estimatedMinutesToBurnout: minutesToBurnout,
      recommendedAction: action,
    };
  }

  /**
   * Generates cognitive domain detailed diagnosis across memory recall, pattern recognition, and logical reasoning.
   */
  public evaluateCognitiveDomains(): CognitiveDomainAssessment[] {
    if (this.telemetryHistory.length < 2) {
      return [
        { domainName: 'Working Memory Recall', baselineSpeedMs: 380, currentSpeedMs: 390, speedDeltaPercent: 2.6, accuracyTrend: 'STABLE' },
        { domainName: 'Pattern Recognition', baselineSpeedMs: 420, currentSpeedMs: 440, speedDeltaPercent: 4.7, accuracyTrend: 'STABLE' },
        { domainName: 'Diagnostic Deductive Logic', baselineSpeedMs: 510, currentSpeedMs: 560, speedDeltaPercent: 9.8, accuracyTrend: 'DEGRADED' },
      ];
    }

    const baseline = this.telemetryHistory[0];
    const latest = this.telemetryHistory[this.telemetryHistory.length - 1];

    const deltaMs = latest.reactionTimeMs - baseline.reactionTimeMs;
    const deltaPercent = Math.round((deltaMs / baseline.reactionTimeMs) * 100);

    let trend: CognitiveDomainAssessment['accuracyTrend'] = 'STABLE';
    if (latest.accuracyRate < baseline.accuracyRate - 5) trend = 'DEGRADED';
    else if (latest.accuracyRate > baseline.accuracyRate + 5) trend = 'IMPROVED';

    return [
      {
        domainName: 'Working Memory Recall',
        baselineSpeedMs: baseline.reactionTimeMs,
        currentSpeedMs: latest.reactionTimeMs,
        speedDeltaPercent: deltaPercent,
        accuracyTrend: trend,
      },
      {
        domainName: 'Pattern Recognition',
        baselineSpeedMs: Math.round(baseline.reactionTimeMs * 1.1),
        currentSpeedMs: Math.round(latest.reactionTimeMs * 1.15),
        speedDeltaPercent: Math.round(deltaPercent * 1.05),
        accuracyTrend: trend,
      },
      {
        domainName: 'Diagnostic Deductive Logic',
        baselineSpeedMs: Math.round(baseline.reactionTimeMs * 1.3),
        currentSpeedMs: Math.round(latest.reactionTimeMs * 1.4),
        speedDeltaPercent: Math.round(deltaPercent * 1.2),
        accuracyTrend: trend === 'STABLE' ? 'DEGRADED' : trend,
      },
    ];
  }

  /**
   * Comprehensive readiness report for current candidate exam performance capabilities.
   */
  public generateReadinessReport(): CognitiveReadinessReport {
    const stamina = this.evaluateMentalStamina();
    const domains = this.evaluateCognitiveDomains();

    const overallReadiness = Math.round((stamina.currentStaminaIndex * 0.6) + (stamina.focusRetentionScore * 0.4));

    let restStrategy = 'Maintain current pacing. Take a 5-minute Pomodoro break every 50 minutes.';
    let restTimeMinutes = 5;

    if (stamina.cognitiveLoadLevel === 'BURNOUT_RISK') {
      restStrategy = 'Critical fatigue detected. Cease study activities for the day and prioritize REM sleep recovery.';
      restTimeMinutes = 480; // 8 hours
    } else if (stamina.cognitiveLoadLevel === 'HIGH_EXHAUSTION') {
      restStrategy = 'High decision fatigue. Take a 20-minute restorative break with hydration and light physical stretch.';
      restTimeMinutes = 20;
    } else if (stamina.cognitiveLoadLevel === 'MODERATE_FATIGUE') {
      restStrategy = 'Moderate fatigue detected. Perform a 10-minute guided mindfulness breathing exercise.';
      restTimeMinutes = 10;
    }

    return {
      overallReadinessScore: overallReadiness,
      staminaState: stamina,
      domainDiagnostics: domains,
      recommendedRestStrategy: restStrategy,
      recoveryTimeMinutesNeeded: restTimeMinutes,
    };
  }
}
