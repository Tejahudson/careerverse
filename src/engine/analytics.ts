// Privacy-conscious local development analytics layer.
// Never records student names, PII, or raw written responses.

export type AnalyticsEventType =
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'first_mission_started'
  | 'mission_decision_made'
  | 'mission_completed'
  | 'mission_abandoned'
  | 'second_mission_started'
  | 'career_pathway_revealed'
  | 'skill_tree_unlocked';

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  timestamp: string;
  elapsedMs?: number;
  meta?: Record<string, string | number | boolean>;
}

const ANALYTICS_STORAGE_KEY = 'careerverse_analytics_v1';
const SESSION_START_KEY = 'careerverse_session_timers_v1';

interface SessionTimers {
  onboardingStartedAt?: number;
  activeMissionStartedAt?: number;
  activeMissionId?: string;
}

function readTimers(): SessionTimers {
  try {
    const raw = sessionStorage.getItem(SESSION_START_KEY);
    return raw ? (JSON.parse(raw) as SessionTimers) : {};
  } catch {
    return {};
  }
}

function writeTimers(timers: SessionTimers) {
  try {
    sessionStorage.setItem(SESSION_START_KEY, JSON.stringify(timers));
  } catch {
    // ignore storage errors
  }
}

export function getAnalyticsEvents(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

export function clearAnalyticsEvents() {
  try {
    localStorage.removeItem(ANALYTICS_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_START_KEY);
  } catch {
    // ignore
  }
}

export function trackEvent(
  type: AnalyticsEventType,
  meta?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  const timers = readTimers();
  let elapsedMs: number | undefined;

  if (type === 'onboarding_started') {
    timers.onboardingStartedAt = now;
    writeTimers(timers);
  } else if (type === 'onboarding_completed' && timers.onboardingStartedAt) {
    elapsedMs = now - timers.onboardingStartedAt;
  } else if (type === 'first_mission_started' || type === 'second_mission_started') {
    timers.activeMissionStartedAt = now;
    if (typeof meta?.missionId === 'string') {
      timers.activeMissionId = meta.missionId;
    }
    writeTimers(timers);
  } else if (
    (type === 'mission_completed' || type === 'mission_abandoned') &&
    timers.activeMissionStartedAt
  ) {
    elapsedMs = now - timers.activeMissionStartedAt;
    timers.activeMissionStartedAt = undefined;
    timers.activeMissionId = undefined;
    writeTimers(timers);
  }

  const event: AnalyticsEvent = {
    id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    timestamp: new Date(now).toISOString(),
    ...(elapsedMs !== undefined ? { elapsedMs } : {}),
    ...(meta ? { meta } : {}),
  };

  try {
    const existing = getAnalyticsEvents();
    const updated = [...existing.slice(-199), event];
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage limits
  }
}

export function getAnalyticsSummary() {
  const events = getAnalyticsEvents();
  const counts: Partial<Record<AnalyticsEventType, number>> = {};
  const onboardingTimes: number[] = [];
  const missionTimes: number[] = [];

  events.forEach((ev) => {
    counts[ev.type] = (counts[ev.type] || 0) + 1;
    if (ev.type === 'onboarding_completed' && ev.elapsedMs) {
      onboardingTimes.push(ev.elapsedMs);
    }
    if (ev.type === 'mission_completed' && ev.elapsedMs) {
      missionTimes.push(ev.elapsedMs);
    }
  });

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length / 1000) : null;

  return {
    totalEvents: events.length,
    counts,
    avgOnboardingSeconds: avg(onboardingTimes),
    avgMissionSeconds: avg(missionTimes),
    recentEvents: events.slice(-10).reverse(),
  };
}
