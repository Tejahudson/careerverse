export type WorldId =
  | 'tech_city'
  | 'medical_kingdom'
  | 'creative_realm'
  | 'business_empire';

export type AttributeKey =
  | 'analytical'
  | 'creativity'
  | 'communication'
  | 'leadership'
  | 'technical'
  | 'research';

export type AvatarId = 'aria' | 'kael' | 'zara' | 'rohan' | 'mira' | 'dev';

export type NavScreen =
  | 'adventure_home'
  | 'world_map'
  | 'active_missions'
  | 'character_profile'
  | 'skill_tree'
  | 'daily_quests'
  | 'achievements'
  | 'nova_companion'
  | 'settings';

export type EnjoymentRating = 'loved' | 'interesting' | 'neutral' | 'challenging';
export type DifficultyRating = 'too_easy' | 'just_right' | 'too_hard';

export interface PlayerProfile {
  name: string;
  educationLevel: string;
  favoriteSubjects: string[];
  interests: string[];
  availableHoursPerWeek: number;
  careerAspirations: string;
  avatarId: AvatarId;
  isDemo: boolean;
  createdAt: string;
}

export interface AttributeScore {
  key: AttributeKey;
  label: string;
  score: number | null; // null when insufficient evidence
  evidenceCount: number;
  evidence: string[];
}

export interface BranchingOption {
  id: string;
  label: string;
  detail: string;
  tradeoff: string;
  impactScore: Partial<Record<AttributeKey, number>>;
  consequenceText: string;
}

export interface AllocationBucket {
  id: string;
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
  recommendedHint?: string;
}

export interface RankingItem {
  id: string;
  label: string;
  context: string;
}

export interface PuzzleOption {
  id: string;
  label: string;
  explanation: string;
  isOptimal: boolean;
}

export type MissionStep =
  | {
      id: string;
      type: 'branching';
      title: string;
      prompt: string;
      scenarioData?: string[];
      options: BranchingOption[];
    }
  | {
      id: string;
      type: 'allocation';
      title: string;
      prompt: string;
      unit: string;
      totalBudget: number;
      buckets: AllocationBucket[];
    }
  | {
      id: string;
      type: 'ranking';
      title: string;
      prompt: string;
      items: RankingItem[];
      idealOrder: string[];
    }
  | {
      id: string;
      type: 'puzzle';
      title: string;
      prompt: string;
      clues: string[];
      options: PuzzleOption[];
    }
  | {
      id: string;
      type: 'text';
      title: string;
      prompt: string;
      placeholder: string;
      minLength: number;
      guidingQuestions: string[];
    };

export interface Mission {
  id: string;
  worldId: WorldId;
  title: string;
  subtitle: string;
  difficulty: 'Initiate' | 'Explorer' | 'Challenger';
  estimatedMinutes: number;
  xpReward: number;
  careerTags: string[];
  roleSimulated: string;
  description: string;
  briefing: string;
  steps: MissionStep[];
  isGenerated?: boolean;
  generatedReason?: string;
}

export interface MissionAnalysis {
  consequencesSummary: string;
  whatYouLearned: string[];
  demonstratedSkills: string[];
  selfReportedVsDemonstrated: string;
  tradeoffsExplained: string;
  recommendedNextMissionId: string;
  recommendedReason: string;
  novaComment: string;
  mode: 'live' | 'demo';
}

export interface MissionRecord {
  missionId: string;
  missionTitle: string;
  worldId: WorldId;
  completedAt: string;
  decisions: Record<string, unknown>;
  writtenResponse: string;
  enjoyment: EnjoymentRating;
  difficultyFeedback: DifficultyRating;
  xpEarned: number;
  attributeGains: Partial<Record<AttributeKey, number>>;
  analysis: MissionAnalysis;
}

export interface CareerPathway {
  id: string;
  title: string;
  worldId: WorldId;
  whyItSuits: string;
  evidence: string[];
  strengths: string[];
  growthAreas: string[];
  educationalRequirements: string;
  alternativeOptions: string[];
  explorationActivity: string;
  status: 'suggested' | 'selected' | 'rejected' | 'exploring';
}

export type SkillNodeState = 'locked' | 'available' | 'in_progress' | 'completed';

export interface SkillResource {
  title: string;
  type: 'Interactive' | 'Video' | 'Guide' | 'Practice';
  duration: string;
}

export interface SkillNode {
  id: string;
  title: string;
  branch: string;
  prerequisites: string[];
  objectives: string[];
  resources: SkillResource[];
  estimatedEffort: string;
  practicalChallenge: string;
  state: SkillNodeState;
  tier: number; // 0..5 horizontal/vertical progression
  lane: number; // 0..2 branch lane
}

export interface SkillTree {
  pathwayId: string;
  pathwayTitle: string;
  adaptedFor: string;
  nodes: SkillNode[];
  mode: 'live' | 'demo';
  generatedAt: string;
}

export interface Quest {
  id: string;
  title: string;
  type: 'daily' | 'weekly_boss';
  description: string;
  durationMinutes: number;
  xpReward: number;
  difficulty: 'gentle' | 'standard' | 'stretch';
  status: 'active' | 'completed';
  steps: string[];
  reflectionPrompt: string;
  reflectionText?: string;
  adaptationNote?: string;
  createdAt: string;
}

export interface SideQuestOpportunity {
  id: string;
  title: string;
  category: 'Hackathon' | 'Workshop' | 'Scholarship' | 'Internship' | 'Challenge';
  worldId: WorldId;
  eligibility: string;
  skills: string[];
  deadline: string;
  sourceUrl: string;
  relevanceReason: string;
  isSample: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  unlockedAt?: string;
}

export interface InventoryItem {
  id: string;
  title: string;
  type: 'Mission Artifact' | 'Quest Deliverable' | 'Boss Trophy' | 'Skill Certificate';
  worldId?: WorldId;
  earnedAt: string;
  summary: string;
}

export interface NovaMessage {
  id: string;
  sender: 'nova' | 'player';
  text: string;
  timestamp: string;
  mode?: 'live' | 'demo';
  suggestedAction?: {
    label: string;
    screen: NavScreen;
    targetId?: string;
  };
}

export interface NovaInsight {
  whatNovaLearned: string;
  emergingInterests: string[];
  demonstratedStrengths: string[];
  selfReportedNote: string;
  nextBestAction: {
    title: string;
    reason: string;
    screen: NavScreen;
    targetId?: string;
  };
  disclaimer: string;
  mode: 'live' | 'demo';
  updatedAt: string;
}

export interface GameState {
  hasOnboarded: boolean;
  profile: PlayerProfile | null;
  xp: number;
  level: number;
  attributes: Record<AttributeKey, AttributeScore>;
  completedMissions: MissionRecord[];
  generatedMissions: Mission[];
  careerPathways: CareerPathway[];
  selectedPathwayId: string | null;
  skillTree: SkillTree | null;
  quests: Quest[];
  achievements: Achievement[];
  inventory: InventoryItem[];
  novaInsight: NovaInsight | null;
  novaChat: NovaMessage[];
  soundEnabled: boolean;
  activeScreen: NavScreen;
  activeWorldId: WorldId | null;
  activeMissionId: string | null;
  aiStatus: {
    geminiConfigured: boolean;
    lastMode: 'live' | 'demo';
  };
}
