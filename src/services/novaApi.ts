import type {
  CareerPathway,
  DifficultyRating,
  EnjoymentRating,
  GameState,
  Mission,
  MissionAnalysis,
  NovaInsight,
  NovaMessage,
  Quest,
  SimLogEntry,
  SimOutcomeTier,
  SkillTree,
  WorldId,
} from '@shared/types';

function buildPlayerContext(state: GameState) {
  return {
    profile: state.profile,
    completedMissions: state.completedMissions.map((m) => ({
      missionId: m.missionId,
      missionTitle: m.missionTitle,
      worldId: m.worldId,
      enjoyment: m.enjoyment,
      difficultyFeedback: m.difficultyFeedback,
      writtenResponse: m.writtenResponse,
      decisions: m.decisions,
      outcomeTier: m.outcomeTier,
    })),
    attributes: state.attributes,
    selectedPathwayId: state.selectedPathwayId,
    questsCompleted: state.quests.filter((q) => q.status === 'completed').map((q) => q.title),
  };
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${url} failed (${res.status}): ${text}`);
  }
  return (await res.json()) as T;
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  geminiConfigured: boolean;
  model: string;
}> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, geminiConfigured: false, model: 'offline' };
    return (await res.json()) as { ok: boolean; geminiConfigured: boolean; model: string };
  } catch {
    return { ok: false, geminiConfigured: false, model: 'offline' };
  }
}

export async function analyzeMissionWithNova(params: {
  missionId: string;
  missionTitle: string;
  worldId: WorldId;
  decisions: Record<string, unknown>;
  writtenResponse: string;
  enjoyment: EnjoymentRating;
  difficultyFeedback: DifficultyRating;
  outcomeTier?: SimOutcomeTier;
  initialWorldState?: Record<string, number>;
  finalWorldState?: Record<string, number>;
  decisionLog?: SimLogEntry[];
  evidenceCollected?: string[];
  state: GameState;
}): Promise<{ analysis: MissionAnalysis; insight: NovaInsight }> {
  return postJson('/api/nova/analyze-mission', {
    missionId: params.missionId,
    missionTitle: params.missionTitle,
    worldId: params.worldId,
    decisions: params.decisions,
    writtenResponse: params.writtenResponse,
    enjoyment: params.enjoyment,
    difficultyFeedback: params.difficultyFeedback,
    outcomeTier: params.outcomeTier,
    initialWorldState: params.initialWorldState,
    finalWorldState: params.finalWorldState,
    decisionLog: params.decisionLog,
    evidenceCollected: params.evidenceCollected,
    context: buildPlayerContext(params.state),
  });
}

export async function generateCareerRecommendations(state: GameState): Promise<{
  pathways: CareerPathway[];
  insight: NovaInsight;
  mode: 'live' | 'demo';
}> {
  return postJson('/api/nova/recommendations', {
    context: buildPlayerContext(state),
  });
}

export async function generatePersonalizedSkillTree(params: {
  pathwayId: string;
  pathwayTitle: string;
  state: GameState;
}): Promise<SkillTree> {
  return postJson('/api/nova/skill-tree', {
    pathwayId: params.pathwayId,
    pathwayTitle: params.pathwayTitle,
    context: buildPlayerContext(params.state),
  });
}

export async function generateQuestPlan(params: {
  state: GameState;
  pathwayTitle?: string;
}): Promise<{ dailyQuest: Quest; weeklyBoss: Quest; mode: 'live' | 'demo' }> {
  return postJson('/api/nova/quests', {
    context: buildPlayerContext(params.state),
    pathwayTitle: params.pathwayTitle,
  });
}

export async function adaptQuestWithNova(params: {
  quest: Quest;
  reason?: string;
  state: GameState;
}): Promise<{
  title: string;
  description: string;
  durationMinutes: number;
  difficulty: 'gentle' | 'standard' | 'stretch';
  steps: string[];
  reflectionPrompt: string;
  adaptationNote: string;
  novaComment: string;
  mode: 'live' | 'demo';
}> {
  return postJson('/api/nova/adapt-quest', {
    quest: params.quest,
    reason: params.reason,
    context: buildPlayerContext(params.state),
  });
}

export async function generateFollowupMission(
  state: GameState
): Promise<{ mission: Mission; mode: 'live' | 'demo' }> {
  return postJson('/api/nova/followup-mission', {
    context: buildPlayerContext(state),
  });
}

export async function chatWithNova(params: {
  message: string;
  state: GameState;
}): Promise<{
  reply: string;
  suggestedAction?: NovaMessage['suggestedAction'];
  mode: 'live' | 'demo';
}> {
  return postJson('/api/nova/chat', {
    message: params.message,
    context: buildPlayerContext(params.state),
  });
}
