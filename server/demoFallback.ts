import type {
  CareerPathway,
  DifficultyRating,
  EnjoymentRating,
  Mission,
  MissionAnalysis,
  NovaInsight,
  PlayerProfile,
  Quest,
  SkillNode,
  WorldId,
} from '../shared/types.js';

interface PlayerContextPayload {
  profile: PlayerProfile;
  completedMissions: Array<{
    missionId: string;
    missionTitle: string;
    worldId: WorldId;
    enjoyment: EnjoymentRating;
    difficultyFeedback: DifficultyRating;
    writtenResponse: string;
    decisions: Record<string, unknown>;
  }>;
  attributes: Record<string, { label: string; score: number | null; evidenceCount: number }>;
  selectedPathwayId?: string | null;
}

export function buildDemoMissionAnalysis(params: {
  missionId: string;
  missionTitle: string;
  worldId: WorldId;
  decisions: Record<string, unknown>;
  writtenResponse: string;
  enjoyment: EnjoymentRating;
  difficultyFeedback: DifficultyRating;
  outcomeTier?: string;
  finalWorldState?: Record<string, number>;
  evidenceCollected?: string[];
  context: PlayerContextPayload;
}): { analysis: MissionAnalysis; insight: NovaInsight } {
  const {
    missionId,
    missionTitle,
    worldId,
    decisions,
    writtenResponse,
    enjoyment,
    difficultyFeedback,
    outcomeTier,
    evidenceCollected,
    context,
  } = params;

  const trimmedNote = writtenResponse.trim();
  const noteSnippet =
    trimmedNote.length > 0
      ? `"${trimmedNote.slice(0, 90)}${trimmedNote.length > 90 ? '...' : ''}"`
      : 'your concise scenario reflection';

  const decisionKeys = Object.keys(decisions);
  const completedIds = new Set([
    ...context.completedMissions.map((m) => m.missionId),
    missionId,
  ]);

  let nextMissionId = 'creative-campaign';
  let nextReason =
    'Testing a creative strategy challenge next helps balance your technical/analytical data with visual storytelling evidence.';

  if (!completedIds.has('startup-crisis')) {
    nextMissionId = 'startup-crisis';
    nextReason =
      'Managing a ₹10,000 budget and 3 teammates in Startup Crisis will reveal how you handle product trade-offs under time pressure.';
  } else if (!completedIds.has('debug-the-future')) {
    nextMissionId = 'debug-the-future';
    nextReason =
      'Debug the Future tests systems logic and sensor troubleshooting in Technology City.';
  } else if (!completedIds.has('research-lab')) {
    nextMissionId = 'research-lab';
    nextReason =
      'Research Lab will test how you isolate variables and interpret experimental evidence.';
  } else if (!completedIds.has('creative-campaign')) {
    nextMissionId = 'creative-campaign';
    nextReason =
      'Creative Campaign explores audience empathy, visual direction, and storytelling craft.';
  }

  const skillByWorld: Record<WorldId, string[]> = {
    tech_city: ['Root-Cause Logic', 'Systems Guardrails', 'Risk-Aware Deployment'],
    medical_kingdom: ['Experimental Control', 'Evidence Interpretation', 'Process Discipline'],
    creative_realm: ['Visual Storytelling', 'Audience Empathy', 'Resource Framing'],
    business_empire: ['Priority Triage', 'Budget Allocation', 'Stakeholder Reasoning'],
  };

  const enjoymentText =
    enjoyment === 'loved'
      ? 'You reported loving this simulation, showing strong intrinsic curiosity here.'
      : enjoyment === 'interesting'
      ? 'You found this mission interesting—a helpful signal worth exploring further.'
      : enjoyment === 'challenging'
      ? 'You found this challenging, which is valuable data about pacing and support.'
      : 'You felt neutral about this mission—an equally useful clue that narrows what energizes you.';

  const difficultyNote =
    difficultyFeedback === 'too_hard'
      ? ' Because you flagged the difficulty as high, NOVA will calibrate upcoming quests with gentler scaffolding.'
      : '';

  const outcomeNote = outcomeTier
    ? `Outcome: ${outcomeTier}. `
    : '';
  const evidenceNote =
    evidenceCollected && evidenceCollected.length > 0
      ? `Key observed actions: ${evidenceCollected.slice(0, 2).join('; ')}. `
      : '';

  const analysis: MissionAnalysis = {
    consequencesSummary: `${outcomeNote}Across ${decisionKeys.length} decision checkpoints in "${missionTitle}", your choices reshaped the live situation. ${evidenceNote}Your in-world message (${noteSnippet}) shows deliberate cause-and-effect thinking.`,
    whatYouLearned: [
      `How real ${worldId.replace('_', ' ')} practitioners weigh competing constraints instead of chasing one "perfect" answer.`,
      'Why validating assumptions early prevents costly downstream rework.',
      'How to communicate trade-offs clearly to teammates or stakeholders.',
    ],
    demonstratedSkills: skillByWorld[worldId],
    selfReportedVsDemonstrated: `Self-reported vs. Demonstrated: ${enjoymentText} Meanwhile, your actual step decisions demonstrated ${skillByWorld[worldId][0]} and ${skillByWorld[worldId][1]}.${
      outcomeTier === 'Mission Setback'
        ? ' Note: a tough simulation outcome never means a career is wrong for you—it highlights which trade-offs to test differently next run!'
        : ''
    }${difficultyNote}`,
    tradeoffsExplained:
      'Every decision in this simulation involved balancing immediate speed against long-term reliability and user trust—the exact tension professionals navigate daily.',
    recommendedNextMissionId: nextMissionId,
    recommendedReason: nextReason,
    novaComment: `Nice work, ${context.profile.name}! Completing "${missionTitle}" (${outcomeTier || 'Completed'}) added concrete gameplay evidence to your explorer dossier.${difficultyNote}`,
    mode: 'demo',
  };

  const worldsVisited = new Set([
    ...context.completedMissions.map((m) => m.worldId),
    worldId,
  ]);

  const insight: NovaInsight = {
    whatNovaLearned: `${context.profile.name} (${context.profile.educationLevel}) has now completed ${completedIds.size} simulation(s) across ${worldsVisited.size} career world(s). Your recent reasoning in "${missionTitle}" (${noteSnippet}) highlights structured decision-making alongside your interest in ${context.profile.favoriteSubjects.join(' & ')}.`,
    emergingInterests: [
      ...new Set([
        ...context.profile.interests.slice(0, 2),
        worldId === 'tech_city'
          ? 'Systems & AI Problem-Solving'
          : worldId === 'creative_realm'
          ? 'Creative Strategy & Design'
          : worldId === 'medical_kingdom'
          ? 'Scientific Investigation'
          : 'Product & Venture Strategy',
      ]),
    ],
    demonstratedStrengths: skillByWorld[worldId],
    selfReportedNote: `Remember: enjoying a task (${enjoyment}) and demonstrating skill in it are two separate signals—NOVA tracks both without labeling you prematurely.`,
    nextBestAction:
      completedIds.size >= 2
        ? {
            title: 'Inspect Your 3 Emerging Career Pathways',
            reason:
              'You now have multi-mission evidence! Review NOVA’s 3 tailored pathways and unlock an interactive skill tree.',
            screen: 'character_profile',
          }
        : {
            title: 'Explore a Second Career World',
            reason: nextReason,
            screen: 'world_map',
          },
    disclaimer:
      'Exploratory simulation insight (Demo AI Simulation mode): CareerVerse guides curiosity and is not a clinical psychometric test.',
    mode: 'demo',
    updatedAt: new Date().toISOString(),
  };

  return { analysis, insight };
}

export function buildDemoRecommendations(context: PlayerContextPayload): {
  pathways: CareerPathway[];
  insight: NovaInsight;
} {
  const { profile, completedMissions } = context;
  const missionTitles = completedMissions.map((m) => m.missionTitle);
  const evidencePrefix =
    missionTitles.length > 0
      ? `Observed in ${missionTitles.join(' & ')}`
      : `Aligned with ${profile.favoriteSubjects.join(' & ')}`;

  const hasTech = completedMissions.some((m) => m.worldId === 'tech_city');
  const hasCreative = completedMissions.some((m) => m.worldId === 'creative_realm');
  const hasBusiness = completedMissions.some((m) => m.worldId === 'business_empire');
  const hasMedical = completedMissions.some((m) => m.worldId === 'medical_kingdom');

  const pathways: CareerPathway[] = [
    {
      id: 'ai-engineer',
      title: 'AI & Creative Systems Engineer',
      worldId: 'tech_city',
      whyItSuits: `Combines your affinity for ${profile.favoriteSubjects[0] || 'logic'} with hands-on problem decomposition and building intelligent tools.`,
      evidence: [
        hasTech
          ? `${evidencePrefix}: Diagnosed root causes and prioritized guardrails over quick hacks.`
          : `Expressed curiosity in ${profile.interests.join(', ')} alongside structured reasoning.`,
        `Fits your ${profile.availableHoursPerWeek} hrs/week pace through modular Python + math sprints.`,
      ],
      strengths: ['Logical Decomposition', 'Curiosity for Systems', 'Trade-off Analysis'],
      growthAreas: ['Foundational Python Fluency', 'Probability & Statistics Intuition'],
      educationalRequirements:
        'After Class 10: Physics, Chemistry & Mathematics (PCM) or Mathematics + Computer Science in Class 11–12, followed by B.Tech/B.Sc in CS/AI/Data Science or open portfolio projects.',
      alternativeOptions: [
        'Data Visualization Engineer',
        'Interactive Web / Game Developer',
        'Robotics Prototyping Specialist',
      ],
      explorationActivity:
        'Build a 30-line Python script that categorizes your daily study expenses and spots top spending categories.',
      status: 'suggested',
    },
    {
      id: 'product-designer',
      title: 'Product & Experience Designer (UI/UX)',
      worldId: 'creative_realm',
      whyItSuits: `Bridges ${profile.favoriteSubjects.join(' & ')} by turning messy human problems into intuitive, visual digital products.`,
      evidence: [
        hasCreative || hasBusiness
          ? `${evidencePrefix}: Balanced user empathy, visual clarity, and practical budget constraints.`
          : `Combines analytical structure with creative expression in your explorer profile.`,
        'Strong fit if you enjoy seeing people immediately understand something you designed.',
      ],
      strengths: ['Audience Empathy', 'Visual Framing', 'Structured Creativity'],
      growthAreas: ['Wireframing & Prototyping Tools (Figma)', 'Usability Testing Interviews'],
      educationalRequirements:
        'Open to ANY Class 11–12 stream (Science, Commerce, or Humanities)! Explore B.Des (NID/UCEED/NIFT) or self-directed UX portfolios alongside any degree.',
      alternativeOptions: [
        'Motion & Interactive Media Designer',
        'Brand Strategist',
        'Technical Product Manager',
      ],
      explorationActivity:
        'Redesign one confusing screen in a school or study app on paper and test it with 2 friends.',
      status: 'suggested',
    },
    {
      id: 'product-entrepreneur',
      title: hasMedical ? 'Bio-Innovation & HealthTech Analyst' : 'Product Manager & Tech Venture Builder',
      worldId: hasMedical ? 'medical_kingdom' : 'business_empire',
      whyItSuits:
        hasMedical
          ? 'Connects scientific rigor and experiment design with real-world tools that help communities.'
          : 'Unites technology, user research, and resource allocation—ideal if you enjoy leading teams and solving real-world bottlenecks.',
      evidence: [
        hasBusiness
          ? `${evidencePrefix}: Prioritized fixing user onboarding before spending limited ₹10,000 marketing cash.`
          : `Demonstrated multi-factor reasoning across constraints (${profile.availableHoursPerWeek} hrs/week availability).`,
      ],
      strengths: ['Resource Prioritization', 'Stakeholder Communication', 'Systems Thinking'],
      growthAreas: ['Basic Data Literacy & Metrics', 'Customer Discovery Interviews'],
      educationalRequirements:
        hasMedical
          ? 'Class 11–12 PCB/PCM + Biotechnology or Biomedical Engineering / Life Sciences Research.'
          : 'Flexible across Commerce, Science, or Humanities; strong foundation in economics, math, and digital product building.',
      alternativeOptions: [
        'Growth & Strategy Analyst',
        'Civic Innovation Fellow',
        'Scientific Research Coordinator',
      ],
      explorationActivity:
        'Interview 3 classmates about one daily study frustration and write a 1-page mini product proposal.',
      status: 'suggested',
    },
  ];

  const insight: NovaInsight = {
    whatNovaLearned: `Across ${completedMissions.length} completed simulation(s), ${profile.name} shows a promising blend of analytical curiosity and creative framing. Rather than locking into one label after Class 10, these 3 pathways let you test real skills hands-on.`,
    emergingInterests: [
      ...new Set([...profile.interests.slice(0, 2), 'Applied Problem-Solving', 'Digital Creation']),
    ],
    demonstratedStrengths: ['Structured Trade-off Thinking', 'Evidence-Based Reasoning'],
    selfReportedNote:
      'Pathways are exploratory hypotheses based on your gameplay so far—select one to test a Skill Tree, or reject any that feel off.',
    nextBestAction: {
      title: 'Select a Pathway & Unlock Your Skill Tree',
      reason: 'Choose one of the 3 generated pathways to generate your personalized interactive roadmap.',
      screen: 'skill_tree',
    },
    disclaimer:
      'Exploratory recommendations (Demo AI Simulation mode): No fabricated compatibility percentages or salary promises.',
    mode: 'demo',
    updatedAt: new Date().toISOString(),
  };

  return { pathways, insight };
}

export function buildDemoSkillTree(params: {
  pathwayId: string;
  pathwayTitle: string;
  profile: PlayerProfile;
}): { pathwayTitle: string; adaptedFor: string; nodes: SkillNode[] } {
  const { pathwayId, pathwayTitle, profile } = params;
  const paceNote = `${profile.educationLevel} • ${profile.availableHoursPerWeek} hrs/week`;

  if (pathwayId === 'product-designer' || pathwayTitle.toLowerCase().includes('design')) {
    return {
      pathwayTitle,
      adaptedFor: paceNote,
      nodes: [
        {
          id: 'ed-foundations',
          title: 'Visual & Human Foundations',
          branch: 'Core Track',
          prerequisites: [],
          objectives: [
            'Understand visual hierarchy, contrast, and typography basics',
            'Practice observing why everyday apps feel easy or frustrating',
          ],
          resources: [
            { title: 'Laws of UX Interactive Guide', type: 'Interactive', duration: '30 mins' },
            { title: 'Design Thinking for Teens', type: 'Guide', duration: '25 mins' },
          ],
          estimatedEffort: '2 hours',
          practicalChallenge: 'Pick 2 apps on your phone and list 3 usability wins and 3 friction points.',
          state: 'available',
          tier: 0,
          lane: 1,
        },
        {
          id: 'wireframing',
          title: 'Sketching & Wireframes',
          branch: 'UX Architecture',
          prerequisites: ['ed-foundations'],
          objectives: ['Translate user flows into low-fidelity paper & digital wireframes'],
          resources: [{ title: 'Figma Basics Walkthrough', type: 'Video', duration: '45 mins' }],
          estimatedEffort: '3 hours',
          practicalChallenge: 'Sketch a 3-screen onboarding flow for a student study planner.',
          state: 'locked',
          tier: 1,
          lane: 0,
        },
        {
          id: 'story-craft',
          title: 'Color, Motion & Story',
          branch: 'Visual Craft',
          prerequisites: ['ed-foundations'],
          objectives: ['Use color moodboards and micro-animations purposefully'],
          resources: [{ title: 'Color Contrast & Accessibility Lab', type: 'Interactive', duration: '30 mins' }],
          estimatedEffort: '2.5 hours',
          practicalChallenge: 'Create a 3-color accessible palette and typography pairing for EcoThread.',
          state: 'locked',
          tier: 1,
          lane: 2,
        },
        {
          id: 'prototyping',
          title: 'Clickable Prototype',
          branch: 'Core Track',
          prerequisites: ['wireframing'],
          objectives: ['Link interactive screens and test flows with real peers'],
          resources: [{ title: 'Interactive Prototyping Sprint', type: 'Practice', duration: '40 mins' }],
          estimatedEffort: '4 hours',
          practicalChallenge: 'Build a clickable 4-screen prototype and test it with 2 classmates.',
          state: 'locked',
          tier: 2,
          lane: 1,
        },
        {
          id: 'case-study',
          title: 'First Design Case Study',
          branch: 'Core Track',
          prerequisites: ['prototyping'],
          objectives: ['Document problem, iterations, and before/after evidence'],
          resources: [{ title: 'Student Portfolio Blueprint', type: 'Guide', duration: '35 mins' }],
          estimatedEffort: '4 hours',
          practicalChallenge: 'Publish a 1-page visual case study summarizing your prototype test.',
          state: 'locked',
          tier: 3,
          lane: 1,
        },
      ],
    };
  }

  // Default AI Engineer / Systems path matching the prompt's signature structure + alternative branch
  return {
    pathwayTitle,
    adaptedFor: paceNote,
    nodes: [
      {
        id: 'ed-foundations',
        title: 'Educational Foundations',
        branch: 'Core Track',
        prerequisites: [],
        objectives: [
          'Map how Class 10–12 Math & Logic connect to real software',
          'Set up a lightweight coding sandbox (VS Code or Replit)',
        ],
        resources: [
          { title: 'How Computers Think (Visual Primer)', type: 'Interactive', duration: '25 mins' },
          { title: 'Class 11–12 Stream & CS Roadmap', type: 'Guide', duration: '15 mins' },
        ],
        estimatedEffort: '1.5 hours',
        practicalChallenge: 'Write step-by-step pseudocode for the Traffic Signal Guardrail you designed.',
        state: 'available',
        tier: 0,
        lane: 1,
      },
      {
        id: 'math-intuition',
        title: 'Mathematics',
        branch: 'Core Track',
        prerequisites: ['ed-foundations'],
        objectives: [
          'Connect algebra, functions, and vectors to coordinate grids and models',
          'Interpret graphs and rates of change intuitively',
        ],
        resources: [
          { title: 'Essence of Linear Functions', type: 'Video', duration: '35 mins' },
          { title: 'Pattern & Ratio Drills', type: 'Practice', duration: '30 mins' },
        ],
        estimatedEffort: '3 hours',
        practicalChallenge: 'Model a linear savings goal equation for a student budget in 5 lines.',
        state: 'locked',
        tier: 1,
        lane: 0,
      },
      {
        id: 'python-basics',
        title: 'Python',
        branch: 'Core Track',
        prerequisites: ['ed-foundations'],
        objectives: [
          'Use variables, lists, conditionals, and loops confidently',
          'Write clean small scripts that automate everyday tasks',
        ],
        resources: [
          { title: 'Python Variables & Loops Sprint', type: 'Interactive', duration: '45 mins' },
          { title: 'Beginner Logic Challenges', type: 'Practice', duration: '40 mins' },
        ],
        estimatedEffort: '4 hours',
        practicalChallenge: 'Build a CLI quiz or pocket-money calculator using Python lists and loops.',
        state: 'locked',
        tier: 1,
        lane: 2,
      },
      {
        id: 'statistics-data',
        title: 'Statistics',
        branch: 'Core Track',
        prerequisites: ['math-intuition', 'python-basics'],
        objectives: [
          'Understand averages, spread, correlation vs. causation, and noisy sensors',
          'Spot biased datasets before training models',
        ],
        resources: [
          { title: 'Seeing Theory: Visual Probability', type: 'Interactive', duration: '40 mins' },
        ],
        estimatedEffort: '3 hours',
        practicalChallenge: 'Analyze 20 rows of sample weather/traffic data and spot 2 outliers.',
        state: 'locked',
        tier: 2,
        lane: 1,
      },
      {
        id: 'creative-viz-branch',
        title: 'Interactive Data Storytelling',
        branch: 'Alternative Branch',
        prerequisites: ['python-basics'],
        objectives: ['Turn raw numbers into clear visual charts and interactive dashboards'],
        resources: [
          { title: 'Chart Choice & Visual Clarity', type: 'Guide', duration: '25 mins' },
        ],
        estimatedEffort: '2.5 hours',
        practicalChallenge: 'Design a clean 3-chart summary of student screen-time habits.',
        state: 'locked',
        tier: 2,
        lane: 2,
      },
      {
        id: 'machine-learning',
        title: 'Machine Learning',
        branch: 'Core Track',
        prerequisites: ['statistics-data'],
        objectives: [
          'Train a simple classifier on clean labeled examples',
          'Evaluate false positives vs. false negatives ethically',
        ],
        resources: [
          { title: 'Teachable Machine Hands-On Lab', type: 'Interactive', duration: '45 mins' },
        ],
        estimatedEffort: '4 hours',
        practicalChallenge: 'Train a small image or text classifier and test 3 tricky edge cases.',
        state: 'locked',
        tier: 3,
        lane: 1,
      },
      {
        id: 'first-ai-project',
        title: 'First AI Project',
        branch: 'Core Track',
        prerequisites: ['machine-learning'],
        objectives: [
          'Ship a complete beginner AI mini-project with documentation',
          'Explain limitations and real-world safeguards clearly',
        ],
        resources: [
          { title: 'Mini-Project Scope Checklist', type: 'Guide', duration: '20 mins' },
        ],
        estimatedEffort: '5 hours',
        practicalChallenge: 'Build a Smart Study Helper or Expense Categorizer and demo it to a friend.',
        state: 'locked',
        tier: 4,
        lane: 1,
      },
      {
        id: 'internship-prep',
        title: 'Internship & Hackathon Prep',
        branch: 'Core Track',
        prerequisites: ['first-ai-project'],
        objectives: [
          'Package 2 projects on GitHub with clear READMEs',
          'Practice explaining your decisions in 3-minute demos',
        ],
        resources: [
          { title: 'Student Hackathon Pitch Template', type: 'Guide', duration: '25 mins' },
        ],
        estimatedEffort: '3 hours',
        practicalChallenge: 'Record a 2-minute walkthrough of your First AI Project for a student showcase.',
        state: 'locked',
        tier: 5,
        lane: 1,
      },
    ],
  };
}

export function buildDemoQuests(params: {
  profile: PlayerProfile;
  pathwayTitle?: string;
}): { dailyQuest: Quest; weeklyBoss: Quest } {
  const { profile, pathwayTitle } = params;
  const now = new Date().toISOString();
  const focusTopic = pathwayTitle || profile.favoriteSubjects[0] || 'Python & Logic';
  const lowTime = profile.availableHoursPerWeek <= 4;

  const dailyQuest: Quest = {
    id: `daily-${Date.now()}`,
    title: focusTopic.toLowerCase().includes('design')
      ? 'Today’s Quest: 20-Minute Interface Deconstruction'
      : 'Today’s Quest: Python Variables & Logic Sprint',
    type: 'daily',
    description: focusTopic.toLowerCase().includes('design')
      ? 'Observe one everyday app screen, sketch a cleaner layout on paper, and note why.'
      : `Tailored to your ${profile.availableHoursPerWeek} hrs/week schedule: master variables and conditionals in 20 focused minutes.`,
    durationMinutes: lowTime ? 15 : 20,
    xpReward: 75,
    difficulty: 'standard',
    status: 'active',
    steps: focusTopic.toLowerCase().includes('design')
      ? [
          'Spend 10 minutes sketching a simpler onboarding screen for a study app.',
          'Test your sketch by asking yourself: can a Class 10 student use it in 30 seconds?',
          'Write a 2-sentence reflection on what you removed.',
        ]
      : [
          'Learn Python variables & basic input/output for 20 minutes.',
          'Complete a beginner challenge: store 3 daily expenses and print the total.',
          'Write a short reflection about what felt intuitive or confusing.',
        ],
    reflectionPrompt: 'What clicked for you today, and what felt tricky?',
    createdAt: now,
  };

  const weeklyBoss: Quest = {
    id: `boss-${Date.now() + 1}`,
    title: focusTopic.toLowerCase().includes('design')
      ? 'Weekly Boss Mission: 3-Screen Campus Helper Prototype'
      : 'Weekly Boss Mission: Basic Python Expense Tracker',
    type: 'weekly_boss',
    description: focusTopic.toLowerCase().includes('design')
      ? 'Combine empathy, layout, and user testing into your first mini design project.'
      : 'Combine variables, lists, and loops into a practical pocket-money expense tracker.',
    durationMinutes: lowTime ? 60 : 90,
    xpReward: 180,
    difficulty: 'standard',
    status: 'active',
    steps: focusTopic.toLowerCase().includes('design')
      ? [
          'Pick one problem students face daily (homework tracking, notes, or bus timings).',
          'Create 3 clean screens (Home, Add Entry, Summary).',
          'Collect feedback from 1 peer and write down 1 improvement.',
        ]
      : [
          'Create a Python list to store expenses (amount + category).',
          'Add a loop that lets a user log 3 items and computes total + highest category.',
          'Write a short reflection on one edge case (e.g., negative numbers).',
        ],
    reflectionPrompt: 'What are you proudest of building in this Boss Mission?',
    createdAt: now,
  };

  return { dailyQuest, weeklyBoss };
}

export function buildDemoQuestAdaptation(quest: Quest): {
  title: string;
  description: string;
  durationMinutes: number;
  difficulty: 'gentle' | 'standard' | 'stretch';
  steps: string[];
  reflectionPrompt: string;
  adaptationNote: string;
  novaComment: string;
} {
  return {
    title: `${quest.title.replace('Today’s Quest:', 'Guided Quest:')} (Scaffolded)`,
    description:
      'NOVA lowered the barrier with a step-by-step guided example so you build confidence without pressure.',
    durationMinutes: Math.max(10, Math.round(quest.durationMinutes * 0.65)),
    difficulty: 'gentle',
    steps: [
      'Start with a pre-written 5-line example and trace what each line does.',
      'Change just ONE value (for example, your own snack budget) and observe the result.',
      'Note one question you still have—no need to solve everything today!',
    ],
    reflectionPrompt: 'Which part became clearer after breaking it into a smaller step?',
    adaptationNote:
      'Adapted by NOVA after you reported high difficulty: reduced scope by 35% and added prerequisite scaffolding.',
    novaComment:
      'Struggling means you hit the edge of new territory—that’s good! I shrunk this quest into bite-sized starter steps so you can gain momentum cleanly.',
  };
}

export function buildDemoFollowupMission(context: PlayerContextPayload): Mission {
  const { profile, completedMissions } = context;
  const lastWorld = completedMissions[completedMissions.length - 1]?.worldId || 'tech_city';
  const id = `nova-custom-${Date.now()}`;

  return {
    id,
    worldId: lastWorld,
    title: `NOVA Custom Quest: Smart Campus Scheduler`,
    subtitle: `Personalized for ${profile.name}`,
    difficulty: 'Explorer',
    estimatedMinutes: 4,
    xpReward: 210,
    careerTags: ['Systems Design', 'User Empathy', 'Applied Math'],
    roleSimulated: 'Cross-Disciplinary Builder',
    description: `Generated specifically around ${profile.name}’s blend of ${profile.favoriteSubjects.join(
      ' & '
    )} and ${profile.availableHoursPerWeek} hrs/week rhythm.`,
    briefing:
      'Students at a local school keep missing club workshops because timetables clash with bus routes. Combine logical rules and clear visual design to fix the scheduler.',
    isGenerated: true,
    generatedReason: `Personalized from your ${completedMissions.length} completed mission(s) and interest in ${
      profile.interests[0] || 'problem-solving'
    }.`,
    steps: [
      {
        id: `${id}-puzzle`,
        type: 'puzzle',
        title: '1. Untangle the Schedule Clash',
        prompt: 'Which rule change eliminates 80% of missed workshops without extending school hours?',
        clues: [
          'Bus departure is fixed at 4:15 PM.',
          'Workshops currently run 4:00 PM – 5:00 PM (causing bus riders to leave after 15 mins).',
          'Lunch break is 50 minutes long; 25 minutes are free after eating.',
        ],
        options: [
          {
            id: 'split-micro',
            label: 'Run 25-min Micro-Studios during Lunch + 3:30–4:10 PM Slot',
            explanation:
              'Fits cleanly before the 4:15 PM bus so day-scholars never have to choose between learning and commuting.',
            isOptimal: true,
          },
          {
            id: 'cancel-bus',
            label: 'Ask buses to wait until 5:15 PM daily',
            explanation: 'Increases transport costs and disrupts families.',
            isOptimal: false,
          },
        ],
      },
      {
        id: `${id}-branch`,
        type: 'branching',
        title: '2. Design the Student Notification',
        prompt: 'How should students see their personalized schedule?',
        options: [
          {
            id: 'visual-timeline',
            label: 'Color-Coded 1-Glance Timeline Card',
            detail: 'Shows free slots, bus countdown, and 1-tap RSVP.',
            tradeoff: 'Requires clean design discipline to stay uncluttered on small phones.',
            impactScore: { creativity: 10, analytical: 10 },
            consequenceText:
              'Workshop attendance jumped 62% because students could spot free slots in 3 seconds.',
          },
          {
            id: 'pdf-table',
            label: 'Weekly Spreadsheet Email',
            detail: 'Complete data table of every room and teacher.',
            tradeoff: 'Fast to generate, but hard to scan on mobile between classes.',
            impactScore: { technical: 8 },
            consequenceText:
              'Only 20% of students opened the PDF on phones, showing why presentation matters as much as logic.',
          },
        ],
      },
      {
        id: `${id}-text`,
        type: 'text',
        title: '3. Connect Logic & Design',
        prompt:
          'In 2 sentences, explain how combining analytical scheduling with human-centered design improved the outcome.',
        placeholder: 'Write your reflection...',
        minLength: 15,
        guidingQuestions: ['Why isn’t a mathematically valid timetable enough if students can’t read it?'],
      },
    ],
  };
}
