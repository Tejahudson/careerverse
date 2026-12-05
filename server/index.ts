import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateStructuredWithGemini, isGeminiConfigured } from './geminiClient.js';
import {
  AdaptedQuestResponseSchema,
  FollowupMissionSchema,
  MissionAnalysisSchema,
  NovaChatResponseSchema,
  QuestPlanResponseSchema,
  RecommendationsResponseSchema,
  SkillTreeResponseSchema,
} from './schemas.js';
import {
  buildDemoFollowupMission,
  buildDemoMissionAnalysis,
  buildDemoQuestAdaptation,
  buildDemoQuests,
  buildDemoRecommendations,
  buildDemoSkillTree,
} from './demoFallback.js';
import type { Mission, SkillNode } from '../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: isGeminiConfigured(),
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  });
});

// 1. Analyze Mission Completion & Update NOVA Insight
app.post('/api/nova/analyze-mission', async (req, res) => {
  const {
    missionId,
    missionTitle,
    worldId,
    decisions,
    writtenResponse,
    enjoyment,
    difficultyFeedback,
    outcomeTier,
    initialWorldState,
    finalWorldState,
    decisionLog,
    evidenceCollected,
    context,
  } = req.body || {};

  if (!missionId || !missionTitle || !worldId || !context?.profile) {
    res.status(400).json({ error: 'Missing required mission analysis payload' });
    return;
  }

  const demoFallback = buildDemoMissionAnalysis({
    missionId,
    missionTitle,
    worldId,
    decisions: decisions || {},
    writtenResponse: writtenResponse || '',
    enjoyment: enjoyment || 'interesting',
    difficultyFeedback: difficultyFeedback || 'just_right',
    outcomeTier,
    finalWorldState,
    evidenceCollected,
    context,
  });

  if (!isGeminiConfigured()) {
    res.json(demoFallback);
    return;
  }

  const prompt = `
Student Context:
${JSON.stringify(context, null, 2)}

Just Completed Mission:
- Mission ID: ${missionId}
- Title: ${missionTitle}
- World: ${worldId}
- Outcome Tier: ${outcomeTier || 'Completed'}
- Initial World State: ${JSON.stringify(initialWorldState || {})}
- Final World State: ${JSON.stringify(finalWorldState || {})}
- Decision Log: ${JSON.stringify(decisionLog || [])}
- Evidence Collected: ${JSON.stringify(evidenceCollected || [])}
- Decisions Made: ${JSON.stringify(decisions)}
- In-World Written Message: ${JSON.stringify(writtenResponse)}
- Self-reported Enjoyment: ${enjoyment}
- Difficulty Feedback: ${difficultyFeedback}

Available Mission IDs to recommend next:
debug-the-future, neural-sentinel, research-lab, biotech-cleanroom, creative-campaign, sonic-architect, startup-crisis, campus-market-launch

Tasks:
1. Analyze the student's actual mission decisions, world-state shifts, outcome (${outcomeTier || 'Completed'}), and written communication, explaining real trade-offs. Never treat a Mission Setback as career unsuitability—frame setbacks as learning signals.
2. Distinguish demonstrated skills vs. self-reported enjoyment/interests.
3. Recommend one uncompleted mission ID and explain why.
4. Update "What NOVA has learned about you" across all completed missions so far.
`;

  const result = await generateStructuredWithGemini(
    prompt,
    MissionAnalysisSchema.extend({
      whatNovaLearned: MissionAnalysisSchema.shape.novaComment,
      emergingInterests: RecommendationsResponseSchema.shape.insight.shape.emergingInterests,
      demonstratedStrengths: RecommendationsResponseSchema.shape.insight.shape.demonstratedStrengths,
      selfReportedNote: RecommendationsResponseSchema.shape.insight.shape.selfReportedNote,
      nextBestAction: RecommendationsResponseSchema.shape.insight.shape.nextBestAction,
      disclaimer: RecommendationsResponseSchema.shape.insight.shape.disclaimer,
    }),
    `{
  "consequencesSummary": "string",
  "whatYouLearned": ["string", "string", "string"],
  "demonstratedSkills": ["string", "string"],
  "selfReportedVsDemonstrated": "string",
  "tradeoffsExplained": "string",
  "recommendedNextMissionId": "string",
  "recommendedReason": "string",
  "novaComment": "string",
  "whatNovaLearned": "string",
  "emergingInterests": ["string"],
  "demonstratedStrengths": ["string"],
  "selfReportedNote": "string",
  "nextBestAction": { "title": "string", "reason": "string", "screen": "adventure_home|world_map|active_missions|character_profile|skill_tree|daily_quests", "targetId": "optional string" },
  "disclaimer": "string"
}`
  );

  if (!result.ok) {
    console.warn('[NOVA analyze-mission fallback]', result.error);
    res.json(demoFallback);
    return;
  }

  const d = result.data;
  res.json({
    analysis: {
      consequencesSummary: d.consequencesSummary,
      whatYouLearned: d.whatYouLearned,
      demonstratedSkills: d.demonstratedSkills,
      selfReportedVsDemonstrated: d.selfReportedVsDemonstrated,
      tradeoffsExplained: d.tradeoffsExplained,
      recommendedNextMissionId: d.recommendedNextMissionId,
      recommendedReason: d.recommendedReason,
      novaComment: d.novaComment,
      mode: 'live',
    },
    insight: {
      whatNovaLearned: d.whatNovaLearned,
      emergingInterests: d.emergingInterests,
      demonstratedStrengths: d.demonstratedStrengths,
      selfReportedNote: d.selfReportedNote,
      nextBestAction: d.nextBestAction,
      disclaimer: d.disclaimer,
      mode: 'live',
      updatedAt: new Date().toISOString(),
    },
  });
});

// 2. Generate 3 Evidence-Backed Career Pathways
app.post('/api/nova/recommendations', async (req, res) => {
  const { context } = req.body || {};
  if (!context?.profile) {
    res.status(400).json({ error: 'Missing player context' });
    return;
  }

  const demoFallback = buildDemoRecommendations(context);
  if (!isGeminiConfigured()) {
    res.json({
      pathways: demoFallback.pathways,
      insight: demoFallback.insight,
      mode: 'demo',
    });
    return;
  }

  const prompt = `
Generate 3 distinct exploratory career pathways for this Indian student based strictly on their mission history, written responses, onboarding context, and learning time.
Do NOT invent salary predictions or compatibility percentages. Cite actual mission titles/decisions as evidence.

Student Context:
${JSON.stringify(context, null, 2)}
`;

  const result = await generateStructuredWithGemini(
    prompt,
    RecommendationsResponseSchema,
    `{
  "pathways": [
    {
      "id": "kebab-case-id",
      "title": "Career Pathway Title",
      "worldId": "tech_city|medical_kingdom|creative_realm|business_empire",
      "whyItSuits": "string",
      "evidence": ["string referencing mission or onboarding"],
      "strengths": ["string"],
      "growthAreas": ["string"],
      "educationalRequirements": "Indian Class 11-12 / UG options",
      "alternativeOptions": ["string", "string"],
      "explorationActivity": "concrete 30-min beginner activity"
    }
  ],
  "insight": {
    "whatNovaLearned": "string",
    "emergingInterests": ["string"],
    "demonstratedStrengths": ["string"],
    "selfReportedNote": "string",
    "nextBestAction": { "title": "string", "reason": "string", "screen": "skill_tree", "targetId": "optional" },
    "disclaimer": "string"
  }
}`
  );

  if (!result.ok) {
    console.warn('[NOVA recommendations fallback]', result.error);
    res.json({
      pathways: demoFallback.pathways,
      insight: demoFallback.insight,
      mode: 'demo',
    });
    return;
  }

  res.json({
    pathways: result.data.pathways.map((p) => ({ ...p, status: 'suggested' })),
    insight: {
      ...result.data.insight,
      mode: 'live',
      updatedAt: new Date().toISOString(),
    },
    mode: 'live',
  });
});

// 3. Generate Personalized Interactive Skill Tree
app.post('/api/nova/skill-tree', async (req, res) => {
  const { pathwayId, pathwayTitle, context } = req.body || {};
  if (!pathwayId || !pathwayTitle || !context?.profile) {
    res.status(400).json({ error: 'Missing pathway or profile context' });
    return;
  }

  const demo = buildDemoSkillTree({ pathwayId, pathwayTitle, profile: context.profile });
  if (!isGeminiConfigured()) {
    res.json({
      pathwayId,
      ...demo,
      mode: 'demo',
      generatedAt: new Date().toISOString(),
    });
    return;
  }

  const prompt = `
Create an interactive RPG career skill tree of 6–8 nodes for "${pathwayTitle}" personalized to this Indian student:
- Education: ${context.profile.educationLevel}
- Available Time: ${context.profile.availableHoursPerWeek} hrs/week
- Subjects: ${context.profile.favoriteSubjects.join(', ')}
- Completed Missions: ${JSON.stringify(context.completedMissions.map((m: { missionTitle: string }) => m.missionTitle))}

Include:
- Starting node (tier 0, lane 1, prerequisites: [])
- Core progression across tiers 1..5 (e.g. Foundations -> Math/Core -> Tools -> Applied Project -> Portfolio/Internship Prep)
- At least one alternative branch node (lane 0 or 2)
`;

  const result = await generateStructuredWithGemini(
    prompt,
    SkillTreeResponseSchema,
    `{
  "pathwayTitle": "string",
  "adaptedFor": "string",
  "nodes": [
    {
      "id": "kebab-id",
      "title": "Skill Name",
      "branch": "Core Track or Alternative Branch",
      "prerequisites": ["parent-id"],
      "objectives": ["string"],
      "resources": [{ "title": "string", "type": "Interactive|Video|Guide|Practice", "duration": "25 mins" }],
      "estimatedEffort": "2 hours",
      "practicalChallenge": "concrete beginner challenge",
      "tier": 0,
      "lane": 1
    }
  ]
}`
  );

  if (!result.ok) {
    console.warn('[NOVA skill-tree fallback]', result.error);
    res.json({
      pathwayId,
      ...demo,
      mode: 'demo',
      generatedAt: new Date().toISOString(),
    });
    return;
  }

  const nodesWithState: SkillNode[] = result.data.nodes.map((n) => ({
    ...n,
    state: n.prerequisites.length === 0 ? 'available' : 'locked',
  }));

  res.json({
    pathwayId,
    pathwayTitle: result.data.pathwayTitle,
    adaptedFor: result.data.adaptedFor,
    nodes: nodesWithState,
    mode: 'live',
    generatedAt: new Date().toISOString(),
  });
});

// 4. Generate Daily & Weekly Boss Quests
app.post('/api/nova/quests', async (req, res) => {
  const { context, pathwayTitle } = req.body || {};
  if (!context?.profile) {
    res.status(400).json({ error: 'Missing player context' });
    return;
  }

  const demo = buildDemoQuests({ profile: context.profile, pathwayTitle });
  if (!isGeminiConfigured()) {
    res.json({ ...demo, mode: 'demo' });
    return;
  }

  const prompt = `
Generate 1 Daily Quest (15–25 min micro-learning + challenge + reflection) and 1 Weekly Boss Mission (practical mini-project) adapted to:
- Student: ${context.profile.name}, ${context.profile.educationLevel}
- Time available: ${context.profile.availableHoursPerWeek} hours/week
- Chosen Pathway: ${pathwayTitle || 'General Exploration'}
- Recent Difficulty Feedback: ${JSON.stringify(
    context.completedMissions.slice(-3).map((m: { difficultyFeedback: string }) => m.difficultyFeedback)
  )}
`;

  const result = await generateStructuredWithGemini(
    prompt,
    QuestPlanResponseSchema,
    `{
  "dailyQuest": {
    "title": "string",
    "description": "string",
    "durationMinutes": 20,
    "xpReward": 75,
    "difficulty": "gentle|standard|stretch",
    "steps": ["string", "string", "string"],
    "reflectionPrompt": "string",
    "adaptationNote": "optional string"
  },
  "weeklyBoss": {
    "title": "string",
    "description": "string",
    "durationMinutes": 90,
    "xpReward": 180,
    "difficulty": "gentle|standard|stretch",
    "steps": ["string", "string", "string"],
    "reflectionPrompt": "string",
    "adaptationNote": "optional string"
  }
}`
  );

  if (!result.ok) {
    console.warn('[NOVA quests fallback]', result.error);
    res.json({ ...demo, mode: 'demo' });
    return;
  }

  const now = new Date().toISOString();
  res.json({
    dailyQuest: {
      id: `daily-${Date.now()}`,
      type: 'daily',
      status: 'active',
      createdAt: now,
      ...result.data.dailyQuest,
    },
    weeklyBoss: {
      id: `boss-${Date.now() + 1}`,
      type: 'weekly_boss',
      status: 'active',
      createdAt: now,
      ...result.data.weeklyBoss,
    },
    mode: 'live',
  });
});

// 5. Adapt Quest when Player Reports Difficulty
app.post('/api/nova/adapt-quest', async (req, res) => {
  const { quest, reason, context } = req.body || {};
  if (!quest || !context?.profile) {
    res.status(400).json({ error: 'Missing quest or context' });
    return;
  }

  const demo = buildDemoQuestAdaptation(quest);
  if (!isGeminiConfigured()) {
    res.json({ ...demo, mode: 'demo' });
    return;
  }

  const prompt = `
The student (${context.profile.name}, ${context.profile.educationLevel}, ${context.profile.availableHoursPerWeek} hrs/week) reported that this quest felt TOO DIFFICULT:
Quest: ${JSON.stringify(quest)}
Student Note: ${reason || 'Too difficult right now'}

Adapt the quest into a supportive, confidence-building prerequisite version with smaller steps, shorter duration, and an encouraging NOVA explanation. Never penalize the student!
`;

  const result = await generateStructuredWithGemini(
    prompt,
    AdaptedQuestResponseSchema,
    `{
  "title": "string",
  "description": "string",
  "durationMinutes": 15,
  "difficulty": "gentle",
  "steps": ["string", "string", "string"],
  "reflectionPrompt": "string",
  "adaptationNote": "string",
  "novaComment": "string"
}`
  );

  if (!result.ok) {
    console.warn('[NOVA adapt-quest fallback]', result.error);
    res.json({ ...demo, mode: 'demo' });
    return;
  }

  res.json({ ...result.data, mode: 'live' });
});

// 6. Generate Personalized Follow-up Mission
app.post('/api/nova/followup-mission', async (req, res) => {
  const { context } = req.body || {};
  if (!context?.profile) {
    res.status(400).json({ error: 'Missing player context' });
    return;
  }

  const demo = buildDemoFollowupMission(context);
  if (!isGeminiConfigured()) {
    res.json({ mission: demo, mode: 'demo' });
    return;
  }

  const prompt = `
Create 1 personalized follow-up RPG career simulation mission for ${context.profile.name} based on their mission history and interests:
${JSON.stringify(context, null, 2)}

It must include:
1. A realistic puzzle with clues and 2-3 options
2. A branching decision with real trade-offs
3. A short written reflection prompt
`;

  const result = await generateStructuredWithGemini(
    prompt,
    FollowupMissionSchema,
    `{
  "id": "nova-mission-unique",
  "worldId": "tech_city|medical_kingdom|creative_realm|business_empire",
  "title": "string",
  "subtitle": "string",
  "difficulty": "Initiate|Explorer|Challenger",
  "estimatedMinutes": 4,
  "xpReward": 210,
  "careerTags": ["string"],
  "roleSimulated": "string",
  "description": "string",
  "briefing": "string",
  "generatedReason": "string",
  "puzzlePrompt": "string",
  "puzzleClues": ["string", "string"],
  "puzzleOptions": [{ "id": "p1", "label": "string", "explanation": "string", "isOptimal": true }],
  "branchingTitle": "string",
  "branchingPrompt": "string",
  "branchingOptions": [
    { "id": "b1", "label": "string", "detail": "string", "tradeoff": "string", "consequenceText": "string" },
    { "id": "b2", "label": "string", "detail": "string", "tradeoff": "string", "consequenceText": "string" }
  ],
  "textPrompt": "string"
}`
  );

  if (!result.ok) {
    console.warn('[NOVA followup-mission fallback]', result.error);
    res.json({ mission: demo, mode: 'demo' });
    return;
  }

  const raw = result.data;
  const mission: Mission = {
    id: raw.id,
    worldId: raw.worldId,
    title: raw.title,
    subtitle: raw.subtitle,
    difficulty: raw.difficulty,
    estimatedMinutes: raw.estimatedMinutes,
    xpReward: raw.xpReward,
    careerTags: raw.careerTags,
    roleSimulated: raw.roleSimulated,
    description: raw.description,
    briefing: raw.briefing,
    isGenerated: true,
    generatedReason: raw.generatedReason,
    steps: [
      {
        id: `${raw.id}-puzzle`,
        type: 'puzzle',
        title: '1. Investigate the Scenario',
        prompt: raw.puzzlePrompt,
        clues: raw.puzzleClues,
        options: raw.puzzleOptions,
      },
      {
        id: `${raw.id}-branch`,
        type: 'branching',
        title: `2. ${raw.branchingTitle}`,
        prompt: raw.branchingPrompt,
        options: raw.branchingOptions.map((o) => ({
          ...o,
          impactScore: { analytical: 10, creativity: 8 },
        })),
      },
      {
        id: `${raw.id}-text`,
        type: 'text',
        title: '3. Explain Your Reasoning',
        prompt: raw.textPrompt,
        placeholder: 'Write 2–3 sentences explaining your approach...',
        minLength: 15,
        guidingQuestions: ['What trade-off mattered most here?'],
      },
    ],
  };

  res.json({ mission, mode: 'live' });
});

// 7. Contextual NOVA Companion Dialogue
app.post('/api/nova/chat', async (req, res) => {
  const { message, context } = req.body || {};
  if (!message || !context?.profile) {
    res.status(400).json({ error: 'Missing message or player context' });
    return;
  }

  const lower = String(message).toLowerCase();
  let fallbackReply = `I’m tracking your journey across CareerVerse, ${context.profile.name}! You’ve completed ${context.completedMissions.length} mission(s) with ${context.profile.availableHoursPerWeek} hrs/week available. `;
  let fallbackAction: { label: string; screen: string } | undefined;

  if (lower.includes('hard') || lower.includes('difficult') || lower.includes('stuck')) {
    fallbackReply +=
      'No stress at all—getting stuck just tells us to adjust pacing! Head to Daily Quests and tap "Too Difficult" so I can split your quest into gentle starter steps.';
    fallbackAction = { label: 'Adapt My Quests', screen: 'daily_quests' };
  } else if (context.completedMissions.length < 2) {
    fallbackReply +=
      'Before locking into any stream or career, try one more simulation in a different world so we can compare real evidence across disciplines.';
    fallbackAction = { label: 'Open World Map', screen: 'world_map' };
  } else {
    fallbackReply +=
      'You have enough mission evidence to review 3 tailored career pathways and unlock your interactive skill tree!';
    fallbackAction = { label: 'View Skill Tree', screen: 'skill_tree' };
  }

  if (!isGeminiConfigured()) {
    res.json({ reply: fallbackReply, suggestedAction: fallbackAction, mode: 'demo' });
    return;
  }

  const prompt = `
Player Message: "${message}"
Full Player Context:
${JSON.stringify(context, null, 2)}

Reply as NOVA, the RPG Game Master & mentor. Be concise (2–4 sentences), cite specific evidence from their profile/missions, never claim clinical psychometric certainty, and suggest one concrete next screen action if helpful.
`;

  const result = await generateStructuredWithGemini(
    prompt,
    NovaChatResponseSchema,
    `{
  "reply": "string",
  "suggestedAction": {
    "label": "short button label",
    "screen": "adventure_home|world_map|active_missions|character_profile|skill_tree|daily_quests|achievements|nova_companion"
  }
}`
  );

  if (!result.ok) {
    console.warn('[NOVA chat fallback]', result.error);
    res.json({ reply: fallbackReply, suggestedAction: fallbackAction, mode: 'demo' });
    return;
  }

  res.json({ ...result.data, mode: 'live' });
});

// Serve built client in production
const distPath = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' || process.argv.includes('--prod')) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(
    `[CareerVerse Server] Running on http://localhost:${PORT} (Gemini: ${
      isGeminiConfigured() ? 'LIVE' : 'DEMO FALLBACK MODE'
    })`
  );
});
