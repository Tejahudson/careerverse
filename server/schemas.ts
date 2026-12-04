import { z } from 'zod';

export const MissionAnalysisSchema = z.object({
  consequencesSummary: z.string().min(10),
  whatYouLearned: z.array(z.string()).min(2).max(5),
  demonstratedSkills: z.array(z.string()).min(1).max(4),
  selfReportedVsDemonstrated: z.string().min(10),
  tradeoffsExplained: z.string().min(10),
  recommendedNextMissionId: z.string(),
  recommendedReason: z.string().min(10),
  novaComment: z.string().min(10),
});

export const NovaInsightSchema = z.object({
  whatNovaLearned: z.string().min(20),
  emergingInterests: z.array(z.string()).min(1).max(5),
  demonstratedStrengths: z.array(z.string()).min(1).max(5),
  selfReportedNote: z.string().min(10),
  nextBestAction: z.object({
    title: z.string(),
    reason: z.string(),
    screen: z.enum([
      'adventure_home',
      'world_map',
      'active_missions',
      'character_profile',
      'skill_tree',
      'daily_quests',
      'achievements',
      'nova_companion',
      'settings',
    ]),
    targetId: z.string().optional(),
  }),
  disclaimer: z.string(),
});

export const CareerPathwayItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  worldId: z.enum(['tech_city', 'medical_kingdom', 'creative_realm', 'business_empire']),
  whyItSuits: z.string(),
  evidence: z.array(z.string()).min(1),
  strengths: z.array(z.string()).min(1),
  growthAreas: z.array(z.string()).min(1),
  educationalRequirements: z.string(),
  alternativeOptions: z.array(z.string()).min(1),
  explorationActivity: z.string(),
});

export const RecommendationsResponseSchema = z.object({
  pathways: z.array(CareerPathwayItemSchema).min(3).transform((arr) => arr.slice(0, 3)),
  insight: NovaInsightSchema,
});

export const SkillNodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  branch: z.string(),
  prerequisites: z.array(z.string()),
  objectives: z.array(z.string()).min(1),
  resources: z
    .array(
      z.object({
        title: z.string(),
        type: z.enum(['Interactive', 'Video', 'Guide', 'Practice']),
        duration: z.string(),
      })
    )
    .min(1),
  estimatedEffort: z.string(),
  practicalChallenge: z.string(),
  tier: z.number().int().min(0).max(6),
  lane: z.number().int().min(0).max(2),
});

export const SkillTreeResponseSchema = z.object({
  pathwayTitle: z.string(),
  adaptedFor: z.string(),
  nodes: z.array(SkillNodeSchema).min(5).max(10),
});

export const QuestPlanResponseSchema = z.object({
  dailyQuest: z.object({
    title: z.string(),
    description: z.string(),
    durationMinutes: z.number().int().min(5).max(120),
    xpReward: z.number().int().min(20).max(200),
    difficulty: z.enum(['gentle', 'standard', 'stretch']),
    steps: z.array(z.string()).min(1).max(6),
    reflectionPrompt: z.string(),
    adaptationNote: z.string().optional(),
  }),
  weeklyBoss: z.object({
    title: z.string(),
    description: z.string(),
    durationMinutes: z.number().int().min(15).max(360),
    xpReward: z.number().int().min(80).max(500),
    difficulty: z.enum(['gentle', 'standard', 'stretch']),
    steps: z.array(z.string()).min(1).max(6),
    reflectionPrompt: z.string(),
    adaptationNote: z.string().optional(),
  }),
});

export const AdaptedQuestResponseSchema = z.object({
  title: z.string(),
  description: z.string(),
  durationMinutes: z.number().int().min(5).max(120),
  difficulty: z.enum(['gentle', 'standard', 'stretch']),
  steps: z.array(z.string()).min(1).max(6),
  reflectionPrompt: z.string(),
  adaptationNote: z.string(),
  novaComment: z.string(),
});

export const FollowupMissionSchema = z.object({
  id: z.string(),
  worldId: z.enum(['tech_city', 'medical_kingdom', 'creative_realm', 'business_empire']),
  title: z.string(),
  subtitle: z.string(),
  difficulty: z.enum(['Initiate', 'Explorer', 'Challenger']),
  estimatedMinutes: z.number().int().min(2).max(15),
  xpReward: z.number().int().min(100).max(350),
  careerTags: z.array(z.string()).min(1).max(6),
  roleSimulated: z.string(),
  description: z.string(),
  briefing: z.string(),
  generatedReason: z.string(),
  puzzlePrompt: z.string(),
  puzzleClues: z.array(z.string()).min(1).max(6),
  puzzleOptions: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        explanation: z.string(),
        isOptimal: z.boolean(),
      })
    )
    .min(2)
    .max(4),
  branchingTitle: z.string(),
  branchingPrompt: z.string(),
  branchingOptions: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        detail: z.string(),
        tradeoff: z.string(),
        consequenceText: z.string(),
      })
    )
    .min(2)
    .transform((arr) => arr.slice(0, 2)),
  textPrompt: z.string(),
});

export const NovaChatResponseSchema = z.object({
  reply: z.string(),
  suggestedAction: z
    .object({
      label: z.string(),
      screen: z.enum([
        'adventure_home',
        'world_map',
        'active_missions',
        'character_profile',
        'skill_tree',
        'daily_quests',
        'achievements',
        'nova_companion',
        'settings',
      ]),
      targetId: z.string().optional(),
    })
    .optional(),
});
