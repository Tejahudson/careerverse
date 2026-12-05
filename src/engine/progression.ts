import type {
  Achievement,
  AttributeKey,
  AttributeScore,
  AvatarId,
  GameState,
  PlayerProfile,
} from '@shared/types';

export interface AvatarOption {
  id: AvatarId;
  name: string;
  archetype: string;
  vibe: string;
  primaryColor: string;
  secondaryColor: string;
}

export const AVATARS: AvatarOption[] = [
  {
    id: 'aria',
    name: 'Aria',
    archetype: 'Starfinder',
    vibe: 'Curious navigator drawn to patterns and possibilities',
    primaryColor: '#22d3ee',
    secondaryColor: '#6366f1',
  },
  {
    id: 'kael',
    name: 'Kael',
    archetype: 'Circuit Weaver',
    vibe: 'Hands-on tinkerer who loves seeing how things work',
    primaryColor: '#38bdf8',
    secondaryColor: '#10b981',
  },
  {
    id: 'zara',
    name: 'Zara',
    archetype: 'Prism Weaver',
    vibe: 'Visual dreamer blending story, rhythm, and craft',
    primaryColor: '#c084fc',
    secondaryColor: '#f472b6',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    archetype: 'Venture Nomad',
    vibe: 'Resourceful strategist rallying people under pressure',
    primaryColor: '#fbbf24',
    secondaryColor: '#f97316',
  },
  {
    id: 'mira',
    name: 'Mira',
    archetype: 'Bio-Scout',
    vibe: 'Observant investigator fascinated by living systems',
    primaryColor: '#10b981',
    secondaryColor: '#22d3ee',
  },
  {
    id: 'dev',
    name: 'Dev',
    archetype: 'Chrono-Scholar',
    vibe: 'Cross-disciplinary explorer connecting clues across worlds',
    primaryColor: '#818cf8',
    secondaryColor: '#c084fc',
  },
];

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  analytical: 'Analytical Problem-Solving',
  creativity: 'Creativity',
  communication: 'Communication',
  leadership: 'Collaboration & Leadership',
  technical: 'Technical Curiosity',
  research: 'Research & Observation',
};

export function createInitialAttributes(): Record<AttributeKey, AttributeScore> {
  return {
    analytical: {
      key: 'analytical',
      label: ATTRIBUTE_LABELS.analytical,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
    creativity: {
      key: 'creativity',
      label: ATTRIBUTE_LABELS.creativity,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
    communication: {
      key: 'communication',
      label: ATTRIBUTE_LABELS.communication,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
    leadership: {
      key: 'leadership',
      label: ATTRIBUTE_LABELS.leadership,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
    technical: {
      key: 'technical',
      label: ATTRIBUTE_LABELS.technical,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
    research: {
      key: 'research',
      label: ATTRIBUTE_LABELS.research,
      score: null,
      evidenceCount: 0,
      evidence: [],
    },
  };
}

export const BASE_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-adventure',
    title: 'First Adventure',
    description: 'Completed your very first CareerVerse simulation mission.',
    icon: 'Compass',
    xpBonus: 50,
  },
  {
    id: 'curious-explorer',
    title: 'Curious Explorer',
    description: 'Completed missions across 2 different career worlds.',
    icon: 'Globe',
    xpBonus: 75,
  },
  {
    id: 'problem-solver',
    title: 'Problem Solver',
    description: 'Demonstrated structured analytical reasoning in a simulation.',
    icon: 'Cpu',
    xpBonus: 60,
  },
  {
    id: 'creative-thinker',
    title: 'Creative Thinker',
    description: 'Crafted an original strategy or concept in Creative Realm.',
    icon: 'Sparkles',
    xpBonus: 60,
  },
  {
    id: 'first-project',
    title: 'First Project',
    description: 'Completed a Daily Quest or Weekly Boss practical challenge.',
    icon: 'Hammer',
    xpBonus: 80,
  },
  {
    id: 'multi-world',
    title: 'Multi-World Explorer',
    description: 'Explored at least 3 distinct career regions in CareerVerse.',
    icon: 'Orbit',
    xpBonus: 120,
  },
  {
    id: 'pathway-seeker',
    title: 'Pathway Architect',
    description: 'Selected a career pathway to explore and unlocked its interactive skill tree.',
    icon: 'GitBranch',
    xpBonus: 70,
  },
];

// Level thresholds: Level 1 = 0, Level 2 = 150, Level 3 = 350, Level 4 = 600, Level 5 = 900...
export function xpThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += 100 + l * 50;
  }
  return total;
}

export function calculateLevelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpThresholdForLevel(level + 1) && level < 50) {
    level++;
  }
  return level;
}

export function getLevelProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const level = calculateLevelFromXp(xp);
  const start = xpThresholdForLevel(level);
  const next = xpThresholdForLevel(level + 1);
  const span = Math.max(1, next - start);
  const earned = Math.max(0, xp - start);
  return {
    level,
    currentLevelXp: earned,
    nextLevelXp: span,
    progressPercent: Math.min(100, Math.round((earned / span) * 100)),
  };
}

export function createDemoAlexProfile(): PlayerProfile {
  return {
    name: 'Alex',
    educationLevel: 'Class 10 Completed',
    favoriteSubjects: ['Mathematics', 'Visual Arts'],
    interests: ['Logic Puzzles', 'Creative Storytelling', 'Building Interactive Projects'],
    availableHoursPerWeek: 6,
    careerAspirations: 'No defined career goal yet — exploring options',
    avatarId: 'aria',
    isDemo: true,
    createdAt: new Date().toISOString(),
    profileCompletedDetails: true,
  };
}

export function createInitialGameState(): GameState {
  return {
    hasOnboarded: false,
    profile: null,
    xp: 0,
    level: 1,
    attributes: createInitialAttributes(),
    completedMissions: [],
    generatedMissions: [],
    careerPathways: [],
    selectedPathwayId: null,
    skillTree: null,
    quests: [],
    achievements: BASE_ACHIEVEMENTS.map((a) => ({ ...a })),
    inventory: [],
    novaInsight: null,
    novaChat: [
      {
        id: 'nova-welcome',
        sender: 'nova',
        text: 'Greetings, Explorer! I am NOVA, your AI Game Master. Pick any world on the map to try real career challenges—no wrong choices, only discoveries.',
        timestamp: new Date().toISOString(),
      },
    ],
    soundEnabled: true,
    activeScreen: 'adventure_home',
    activeWorldId: null,
    activeMissionId: null,
    aiStatus: {
      geminiConfigured: false,
      lastMode: 'demo',
    },
  };
}

export function evaluateAchievements(state: GameState): {
  updatedAchievements: Achievement[];
  newlyUnlocked: Achievement[];
} {
  const now = new Date().toISOString();
  const worldsCompleted = new Set(state.completedMissions.map((m) => m.worldId));
  const newlyUnlocked: Achievement[] = [];

  const updatedAchievements = state.achievements.map((ach) => {
    if (ach.unlockedAt) return ach;

    let shouldUnlock = false;
    switch (ach.id) {
      case 'first-adventure':
        shouldUnlock = state.completedMissions.length >= 1;
        break;
      case 'curious-explorer':
        shouldUnlock = worldsCompleted.size >= 2;
        break;
      case 'multi-world':
        shouldUnlock = worldsCompleted.size >= 3;
        break;
      case 'problem-solver':
        shouldUnlock =
          (state.attributes.analytical.score ?? 0) >= 25 ||
          state.completedMissions.some((m) => m.worldId === 'tech_city');
        break;
      case 'creative-thinker':
        shouldUnlock =
          (state.attributes.creativity.score ?? 0) >= 25 ||
          state.completedMissions.some((m) => m.worldId === 'creative_realm');
        break;
      case 'first-project':
        shouldUnlock = state.quests.some((q) => q.status === 'completed');
        break;
      case 'pathway-seeker':
        shouldUnlock = Boolean(state.selectedPathwayId && state.skillTree);
        break;
    }

    if (shouldUnlock) {
      const unlocked = { ...ach, unlockedAt: now };
      newlyUnlocked.push(unlocked);
      return unlocked;
    }
    return ach;
  });

  return { updatedAchievements, newlyUnlocked };
}
