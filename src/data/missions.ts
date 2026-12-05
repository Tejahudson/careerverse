import type { Mission } from '@shared/types';
import { EXTRA_REACTIVE_SIMULATIONS } from './reactiveSimulations';

const BASE_CORE_MISSIONS: Mission[] = [
  // =========================================================================
  // TECHNOLOGY CITY (2 Missions)
  // =========================================================================
  {
    id: 'debug-the-future',
    worldId: 'tech_city',
    title: 'Debug the Future',
    subtitle: 'Smart Traffic Grid Incident',
    difficulty: 'Initiate',
    estimatedMinutes: 4,
    xpReward: 180,
    careerTags: ['Software Engineering', 'Systems Logic', 'Data Science'],
    roleSimulated: 'Junior Systems Engineer',
    description:
      'Technology City’s central intersection is gridlocked. Inspect the traffic rule logic, spot the bug causing emergency delays, and allocate patch hours.',
    briefing:
      'At 8:30 AM rush hour, East-West buses are frozen for 14 minutes while empty North-South lanes stay green. You have access to the signal rules and live intersection sensors.',
    steps: [
      {
        id: 'dtf-puzzle',
        type: 'puzzle',
        title: '1. Inspect Logic & Sensor Data',
        prompt:
          'Review the signal controller rules and live counts below. Which rule interaction is causing the East-West gridlock?',
        clues: [
          'Rule A: If Pedestrian_Button == TRUE, extend North-South Green by +30s.',
          'Rule B: Emergency_Override clears ALL queues only when Queue_Wait > 600s.',
          'Sensor Log: North-South Pedestrian_Button is stuck TRUE due to rain moisture (0 pedestrians detected).',
          'Live Telemetry: East-West queue = 42 vehicles (Wait: 540s). North-South queue = 1 vehicle.',
        ],
        options: [
          {
            id: 'opt-stuck-sensor',
            label: 'Stuck Pedestrian Sensor + Uncapped Rule A Extension',
            explanation:
              'Rule A keeps extending North-South green infinitely because the stuck button always reads TRUE, while East-West has not hit the 600s Emergency_Override yet.',
            isOptimal: true,
          },
          {
            id: 'opt-too-many-buses',
            label: 'Too many buses entering East-West simultaneously',
            explanation:
              '42 vehicles is normal rush-hour load; the real anomaly is 0 pedestrians triggering endless +30s extensions.',
            isOptimal: false,
          },
          {
            id: 'opt-emergency-bug',
            label: 'Rule B threshold is set too low at 600s',
            explanation:
              'Lowering 600s treats a symptom rather than the root cause: a faulty sensor input bypassing sanity checks.',
            isOptimal: false,
          },
        ],
      },
      {
        id: 'dtf-allocation',
        type: 'allocation',
        title: '2. Allocate Engineering Patch Hours',
        prompt:
          'You have 10 Engineering Hours before the evening rush. Distribute them across fixes and safeguards.',
        unit: 'hrs',
        totalBudget: 10,
        buckets: [
          {
            id: 'logic_cap',
            label: 'Add Max-Wait Guardrail in Code',
            description: 'Cap consecutive extensions so no lane starves beyond 120s.',
            min: 0,
            max: 6,
            step: 1,
            recommendedHint: 'Prevents future software deadlocks',
          },
          {
            id: 'sensor_check',
            label: 'Hardware & Cross-Sensor Check',
            description: 'Pair button signal with camera/motion check before extending.',
            min: 0,
            max: 6,
            step: 1,
          },
          {
            id: 'monitoring',
            label: 'Live Anomaly Alert Dashboard',
            description: 'Notify operators whenever a button stays active > 3 minutes.',
            min: 0,
            max: 5,
            step: 1,
          },
        ],
      },
      {
        id: 'dtf-branching',
        type: 'branching',
        title: '3. Deployment Trade-off',
        prompt:
          'Your fix is ready at 4:45 PM. How do you roll it out across the 18 city junctions?',
        options: [
          {
            id: 'canary',
            label: 'Canary Rollout (2 Junctions First)',
            detail: 'Test on 2 junctions for 30 minutes, verify telemetry, then roll out.',
            tradeoff: 'Delays full city relief by 30 mins, but avoids crashing all 18 signals if an edge case exists.',
            impactScore: { analytical: 12, technical: 10 },
            consequenceText:
              'The 2 test junctions stabilized in 12 minutes with zero regressions, giving your team confidence to patch all 18 junctions safely.',
          },
          {
            id: 'instant-all',
            label: 'Push Immediately to All 18 Junctions',
            detail: 'Deploy city-wide at once to clear evening traffic right away.',
            tradeoff: 'Fastest possible relief, but any untested edge case could black out the whole grid.',
            impactScore: { leadership: 8, technical: 6 },
            consequenceText:
              'Traffic cleared quickly at 16 junctions, though 2 older controllers rebooted unexpectedly and needed manual resets.',
          },
        ],
      },
      {
        id: 'dtf-text',
        type: 'text',
        title: '4. Incident Post-Mortem Note',
        prompt:
          'Write a brief 2–3 sentence explanation for the City Mayor explaining why cross-checking sensor data matters in automated systems.',
        placeholder: 'e.g., Automation should never trust a single raw sensor without...',
        minLength: 20,
        guidingQuestions: [
          'What failed in the real world vs. the code?',
          'How does your fix stop this from happening again?',
        ],
      },
    ],
  },
  {
    id: 'neural-sentinel',
    worldId: 'tech_city',
    title: 'Data Signal Anomaly',
    subtitle: 'AI Flood-Warning Calibration',
    difficulty: 'Explorer',
    estimatedMinutes: 5,
    xpReward: 210,
    careerTags: ['AI & Machine Learning', 'Data Science', 'Civic Tech'],
    roleSimulated: 'AI & Data Analyst',
    description:
      'A coastal town’s river-monitoring AI keeps issuing false flood alarms at midnight. Diagnose the biased training data and balance precision vs. safety.',
    briefing:
      'Residents are ignoring alerts because 4 alarms this month were false. Yet monsoon season starts next week, so missing a real flood is unacceptable.',
    steps: [
      {
        id: 'ns-puzzle',
        type: 'puzzle',
        title: '1. Audit the Training Dataset',
        prompt:
          'Look at the dataset diagnostics below. Why is the model firing false alarms every night at 12:15 AM?',
        clues: [
          'Model Inputs: River_Height, Upstream_Rain, Tide_Level, Timestamp.',
          'Observation: False alarms always coincide with High Tide + Calm Upstream Rain.',
          'Dataset History: 85% of flood examples in training data occurred during High Tide.',
          'Note: River_Height sensor reads 1.8m (Safe threshold < 3.2m).',
        ],
        options: [
          {
            id: 'spurious-tide',
            label: 'Spurious Correlation: Model Over-Weighted Tide_Level',
            explanation:
              'Because past floods happened during high tides, the model learned "High Tide = Flood" instead of checking River_Height + Upstream_Rain together.',
            isOptimal: true,
          },
          {
            id: 'clock-bug',
            label: 'Timestamp clock is in the wrong timezone',
            explanation:
              'Even if shifted, tide height is physically driving the prediction spike.',
            isOptimal: false,
          },
          {
            id: 'missing-wind',
            label: 'Wind speed is not in the inputs',
            explanation:
              'Wind speed alone would not explain predictable daily tidal false positives.',
            isOptimal: false,
          },
        ],
      },
      {
        id: 'ns-ranking',
        type: 'ranking',
        title: '2. Prioritize Data Pipeline Fixes',
        prompt:
          'Rank these engineering actions from highest priority (1) to lowest priority (3) before monsoon arrival.',
        items: [
          {
            id: 'retrain-features',
            label: 'Rebalance training data with normal high-tide non-flood nights',
            context: 'Teaches the AI that normal high tides are safe.',
          },
          {
            id: 'rule-gate',
            label: 'Add a physical safety rule: Require River_Height > 2.6m before Siren',
            context: 'Immediate safety guardrail against false public alarms.',
          },
          {
            id: 'ui-confidence',
            label: 'Show confidence % and sensor breakdown to town engineers',
            context: 'Helps humans verify alerts before broadcasting.',
          },
        ],
        idealOrder: ['rule-gate', 'retrain-features', 'ui-confidence'],
      },
      {
        id: 'ns-text',
        type: 'text',
        title: '3. Explain the AI Trade-off',
        prompt:
          'In 2–3 sentences, explain to the town council how you decide between "too many false alarms" and "missing a real flood".',
        placeholder: 'Write how you balance citizen trust with emergency safety...',
        minLength: 20,
        guidingQuestions: [
          'What happens if people stop trusting alerts?',
          'How can human-in-the-loop review help?',
        ],
      },
    ],
  },

  // =========================================================================
  // MEDICAL KINGDOM (2 Educational, Non-Clinical Missions)
  // =========================================================================
  {
    id: 'research-lab',
    worldId: 'medical_kingdom',
    title: 'Research Lab: Growth Mystery',
    subtitle: 'Controlled Botanical Experiment',
    difficulty: 'Initiate',
    estimatedMinutes: 4,
    xpReward: 180,
    careerTags: ['Scientific Research', 'Biotechnology', 'Data Analysis'],
    roleSimulated: 'Junior Research Scientist',
    description:
      'A research team is investigating why rice seedlings grow differently across green-house trays. Identify variables, design a fair trial, and interpret results.',
    briefing:
      'Educational Simulation: Two school bio-labs tested identical rice seeds, yet Tray B grew 40% taller than Tray A. Was it the nutrient mist, sunlight hours, or soil pH?',
    steps: [
      {
        id: 'rl-puzzle',
        type: 'puzzle',
        title: '1. Spot the Flawed Experiment',
        prompt:
          'Look at the first lab report below. Why can the team NOT conclude that Nutrient X caused the 40% extra growth?',
        clues: [
          'Tray A: Clay soil, 4 hours sunlight, plain water, 24°C.',
          'Tray B: Loamy soil, 8 hours sunlight, Nutrient X water, 28°C.',
          'Result: Tray B grew 14cm; Tray A grew 10cm.',
        ],
        options: [
          {
            id: 'confounded-vars',
            label: 'Too many variables changed at once (soil, light, temp, and nutrient)',
            explanation:
              'In a valid scientific experiment, only ONE independent variable should change while all others stay controlled.',
            isOptimal: true,
          },
          {
            id: 'tray-small',
            label: '14cm is not significantly taller than 10cm',
            explanation:
              '40% growth is noticeable, but without controlling light and soil, we cannot attribute it to Nutrient X.',
            isOptimal: false,
          },
          {
            id: 'wrong-seed',
            label: 'Rice seedlings cannot grow in clay soil',
            explanation:
              'Tray A still grew 10cm; the core scientific flaw is confounded variables.',
            isOptimal: false,
          },
        ],
      },
      {
        id: 'rl-allocation',
        type: 'allocation',
        title: '2. Design a Controlled Trial Budget',
        prompt:
          'You have 12 Lab Credits to run a clean follow-up study isolating Nutrient X. Allocate credits wisely.',
        unit: 'credits',
        totalBudget: 12,
        buckets: [
          {
            id: 'control_group',
            label: 'Baseline Control Trays (Plain Water)',
            description: 'Identical soil, 8h light, 26°C — no nutrient added.',
            min: 1,
            max: 6,
            step: 1,
          },
          {
            id: 'nutrient_group',
            label: 'Test Trays (Nutrient X)',
            description: 'Identical soil, 8h light, 26°C — with Nutrient X.',
            min: 1,
            max: 6,
            step: 1,
          },
          {
            id: 'calibration',
            label: 'Sensor Calibration & Blind Measurement',
            description: 'Ensure light meters and rulers are unbiased across trays.',
            min: 0,
            max: 4,
            step: 1,
          },
        ],
      },
      {
        id: 'rl-branching',
        type: 'branching',
        title: '3. Interpret Unexpected Observation',
        prompt:
          'After your controlled trial: Control averaged 13.1cm, Nutrient X averaged 13.4cm, but ONE high-sunlight shelf reached 17.0cm regardless of water. What is your next step?',
        options: [
          {
            id: 'publish-light',
            label: 'Pivot Hypothesis to Light Intensity & Report Null Result on Nutrient X',
            detail: 'Document honestly that Nutrient X had minimal effect and test light hours next.',
            tradeoff: 'Requires admitting the original hype around Nutrient X was wrong, but advances true science.',
            impactScore: { research: 14, analytical: 10 },
            consequenceText:
              'Your transparent lab report earned peer praise and uncovered that photosynthetic light duration was the real growth driver!',
          },
          {
            id: 'tweak-dose',
            label: 'Double Nutrient X Concentration Immediately',
            detail: 'Assume the dose was simply too weak and test 2x concentration.',
            tradeoff: 'Keeps focus on the nutrient product, though high salt concentration risks stressing seedlings.',
            impactScore: { research: 7, technical: 6 },
            consequenceText:
              'Higher concentration slightly yellowed leaf tips, reminding the team why measuring baseline factors like light first saves resources.',
          },
        ],
      },
      {
        id: 'rl-text',
        type: 'text',
        title: '4. Lab Conclusion Summary',
        prompt:
          'Summarize in 2–3 sentences what this experiment taught you about separating correlation from cause in research.',
        placeholder: 'e.g., Even when an outcome looks dramatic, we must control...',
        minLength: 20,
        guidingQuestions: [
          'Why do control groups matter?',
          'How should scientists react when data contradicts their first guess?',
        ],
      },
    ],
  },
  {
    id: 'biotech-cleanroom',
    worldId: 'medical_kingdom',
    title: 'Cold-Chain Bio Relay',
    subtitle: 'Biotech Preservation & Logistics',
    difficulty: 'Explorer',
    estimatedMinutes: 4,
    xpReward: 200,
    careerTags: ['Biotechnology', 'Healthcare Operations', 'Quality Assurance'],
    roleSimulated: 'Bio-Logistics Coordinator',
    description:
      'Educational Logistics Simulation: Transport temperature-sensitive diagnostic reagents (must stay 2°C–8°C) across a 6-hour rural relay during a 41°C summer afternoon.',
    briefing:
      'One refrigerated van just broke down 90 minutes from the district science center. You must preserve sample integrity using available passive coolers and relay bikes.',
    steps: [
      {
        id: 'bc-branching',
        type: 'branching',
        title: '1. Emergency Thermal Transfer',
        prompt:
          'Box internal temp is climbing at +0.6°C every 10 minutes (currently 5.8°C). Choose your immediate response:',
        options: [
          {
            id: 'split-coolers',
            label: 'Transfer to Dual Phase-Change Insulated Packs on Fast Relay',
            detail: 'Move vials into pre-chilled 4°C gel packs and dispatch two shaded courier bikes.',
            tradeoff: 'Brief 90-second exposure during transfer, but locks stable cooling for 4 hours.',
            impactScore: { research: 10, analytical: 10 },
            consequenceText:
              'Temperature spiked briefly to 6.4°C during transfer, then stabilized cleanly at 4.5°C for the remaining route.',
          },
          {
            id: 'dry-ice',
            label: 'Pack Regular Ice Directly Around Reagent Vials',
            detail: 'Use emergency ice blocks from a nearby depot to chill rapidly.',
            tradeoff: 'Cheap and instant, but direct ice risks freezing (< 0°C) and ruining protein reagents.',
            impactScore: { leadership: 6, research: 5 },
            consequenceText:
              'Two outer vials dropped below 1°C and had to be flagged for quality check, teaching the team why thermal buffers matter.',
          },
        ],
      },
      {
        id: 'bc-ranking',
        type: 'ranking',
        title: '2. Quality Verification Order',
        prompt:
          'Upon arrival at the district bio-lab, rank the verification steps from first (1) to last (3).',
        items: [
          {
            id: 'read-logger',
            label: 'Download continuous digital temperature logger history',
            context: 'Proves whether vials stayed within 2°C–8°C the entire journey.',
          },
          {
            id: 'quarantine-tag',
            label: 'Quarantine & label any exposed batch before lab distribution',
            context: 'Prevents compromised reagents from skewing lab tests.',
          },
          {
            id: 'root-cause',
            label: 'Update SOP checklist for summer van maintenance',
            context: 'Prevents future breakdowns on hot routes.',
          },
        ],
        idealOrder: ['read-logger', 'quarantine-tag', 'root-cause'],
      },
      {
        id: 'bc-text',
        type: 'text',
        title: '3. Quality Assurance Memo',
        prompt:
          'In 2–3 sentences, explain why continuous data logging and documentation are critical in biotechnology and healthcare operations.',
        placeholder: 'Describe why guessing "it feels cold" is not enough...',
        minLength: 20,
        guidingQuestions: [
          'What risk occurs if compromised samples are used without knowing?',
        ],
      },
    ],
  },

  // =========================================================================
  // CREATIVE REALM (2 Missions)
  // =========================================================================
  {
    id: 'creative-campaign',
    worldId: 'creative_realm',
    title: 'Creative Campaign: EcoThread',
    subtitle: 'Sustainable Fashion Launch',
    difficulty: 'Initiate',
    estimatedMinutes: 4,
    xpReward: 185,
    careerTags: ['Brand Design', 'Filmmaking', 'Content Strategy'],
    roleSimulated: 'Creative Director',
    description:
      'EcoThread upcycles discarded denim and cotton into street-ready jackets for Indian Gen-Z buyers. Craft the audience strategy, visual direction, and budget split.',
    briefing:
      'Fast fashion dominates college campuses because it looks trendy and affordable. EcoThread wants sustainable clothing to feel exciting—not preachy.',
    steps: [
      {
        id: 'cc-branching',
        type: 'branching',
        title: '1. Choose Visual & Storytelling Direction',
        prompt:
          'Which creative concept will anchor the launch campaign?',
        options: [
          {
            id: 'street-remix',
            label: '"Remix Your Roots" — Neon Streetwear + Tailor Craft Reels',
            detail: 'Fast-cut 20s films showing local artisans transforming scrap denim into bold street jackets.',
            tradeoff: 'High energy and shareable, but requires careful craft so sustainability still feels authentic.',
            impactScore: { creativity: 14, communication: 10 },
            consequenceText:
              'Campus test viewers loved seeing the craft transformation—38% shared the teaser story without needing eco-lectures.',
          },
          {
            id: 'impact-infographic',
            label: '"Save 2,700 Liters" — Minimalist Data Poster Series',
            detail: 'Clean editorial photography highlighting exact water and carbon savings per jacket.',
            tradeoff: 'Builds deep credibility with eco-conscious buyers, though slower to spark viral campus buzz.',
            impactScore: { analytical: 8, creativity: 10 },
            consequenceText:
              'Design mentors praised the clarity and honesty, while students asked for bolder styling visuals alongside the stats.',
          },
        ],
      },
      {
        id: 'cc-allocation',
        type: 'allocation',
        title: '2. Allocate ₹10,000 Launch Creative Budget',
        prompt:
          'Distribute ₹10,000 (in ₹1,000 blocks) across production channels for maximum cultural impact.',
        unit: '₹',
        totalBudget: 10000,
        buckets: [
          {
            id: 'short_film',
            label: 'Artisan Transformation Reel Shoot',
            description: 'Lighting, editing & sound design for hero vertical video.',
            min: 0,
            max: 7000,
            step: 1000,
          },
          {
            id: 'campus_creators',
            label: 'College Stylist Collaborations',
            description: 'Seed 5 campus creators to style one jacket 3 ways.',
            min: 0,
            max: 6000,
            step: 1000,
          },
          {
            id: 'popup_lookbook',
            label: 'Interactive QR Tag & Lookbook Zine',
            description: 'Scannable story tag showing who stitched each piece.',
            min: 0,
            max: 5000,
            step: 1000,
          },
        ],
      },
      {
        id: 'cc-ranking',
        type: 'ranking',
        title: '3. Sequence the Launch Hook',
        prompt:
          'Rank these 3 story beats in the best order for a 15-second opening video.',
        items: [
          {
            id: 'hook-visual',
            label: 'Close-up: Scissors slicing scrap denim to a crisp beat drop',
            context: 'Grabs attention in the first 2 seconds.',
          },
          {
            id: 'reveal-fit',
            label: 'Hero reveal: Model wearing finished embroidered street jacket',
            context: 'Shows aspirational style payoff.',
          },
          {
            id: 'cta-story',
            label: 'On-screen line: "Zero new cotton. 100% your story."',
            context: 'Leaves a memorable brand takeaway.',
          },
        ],
        idealOrder: ['hook-visual', 'reveal-fit', 'cta-story'],
      },
      {
        id: 'cc-text',
        type: 'text',
        title: '4. Defend Your Creative Strategy',
        prompt:
          'Write your campaign tagline and 2 sentences explaining why your target audience would care.',
        placeholder: 'Tagline + why this resonates with Indian students aged 16–22...',
        minLength: 20,
        guidingQuestions: [
          'What emotion does your campaign trigger?',
          'How does it avoid sounding generic?',
        ],
      },
    ],
  },
  {
    id: 'sonic-architect',
    worldId: 'creative_realm',
    title: 'Space Museum Exhibit',
    subtitle: 'Interactive Architecture & Animation',
    difficulty: 'Explorer',
    estimatedMinutes: 4,
    xpReward: 205,
    careerTags: ['Architecture', 'Animation', 'Experience Design'],
    roleSimulated: 'Spatial & Motion Designer',
    description:
      'Design a walk-through interactive exhibit celebrating India’s lunar & Mars missions for visiting school groups. Balance crowd flow, visual wonder, and accessibility.',
    briefing:
      'The museum hall is compact (12m × 8m) and hosts 60 energetic students at once. Static text boards get ignored in 10 seconds!',
    steps: [
      {
        id: 'sa-branching',
        type: 'branching',
        title: '1. Pick the Centerpiece Experience',
        prompt:
          'Choose how visitors first experience the Orbital Entry zone:',
        options: [
          {
            id: 'projection-dome',
            label: 'Curved Projection Tunnel + Tactile Rover Floor',
            detail: 'Motion-reactive starfield walls that respond as students walk across lunar regolith tiles.',
            tradeoff: 'Unforgettable immersion, but needs careful lighting so wheelchairs and labels remain clear.',
            impactScore: { creativity: 13, technical: 8 },
            consequenceText:
              'Students gasped entering the tunnel—and adding subtle floor edge-lights kept accessibility smooth for everyone.',
          },
          {
            id: 'miniature-diorama',
            label: 'Interactive Cross-Section Rocket Diorama + AR Tablets',
            detail: 'Physical cutaway spacecraft paired with animated AR fuel-stage overlays.',
            tradeoff: 'Highly educational and tactile, though tablet queues can bottleneck with 60 visitors.',
            impactScore: { creativity: 9, analytical: 10 },
            consequenceText:
              'Curious learners spent 15 minutes inspecting rocket stages, though you noticed two extra viewing stations were needed to prevent crowding.',
          },
        ],
      },
      {
        id: 'sa-ranking',
        type: 'ranking',
        title: '2. Design Visitor Flow Sequence',
        prompt:
          'Order the 3 zones of the exhibit so excitement builds naturally without crowding.',
        items: [
          {
            id: 'zone-spark',
            label: 'Launch Countdown Portal (30-sec sensory spark)',
            context: 'Quickly pulls groups inward away from the doorway.',
          },
          {
            id: 'zone-build',
            label: 'Mission Control Sandbox (Hands-on trajectory puzzle)',
            context: 'Deeper interactive zone with wide standing space.',
          },
          {
            id: 'zone-reflect',
            label: 'Future Explorers Wall (Leave your own mission postcard)',
            context: 'Calm exit space before returning to the lobby.',
          },
        ],
        idealOrder: ['zone-spark', 'zone-build', 'zone-reflect'],
      },
      {
        id: 'sa-text',
        type: 'text',
        title: '3. Accessibility & Emotion Pitch',
        prompt:
          'In 2–3 sentences, describe one detail you would add so a visually impaired or younger student experiences the same sense of wonder.',
        placeholder: 'e.g., Add textured 3D terrain maps paired with spatial audio narration...',
        minLength: 20,
        guidingQuestions: [
          'How can sound, touch, or pacing make design inclusive?',
        ],
      },
    ],
  },

  // =========================================================================
  // BUSINESS EMPIRE (2 Missions, including Signature Startup Crisis)
  // =========================================================================
  {
    id: 'startup-crisis',
    worldId: 'business_empire',
    title: 'Startup Crisis: 7 Days to Launch',
    subtitle: 'Product Rescue & Resource Strategy',
    difficulty: 'Explorer',
    estimatedMinutes: 5,
    xpReward: 220,
    careerTags: ['Entrepreneurship', 'Product Management', 'Leadership'],
    roleSimulated: 'Founder & Product Lead',
    description:
      'You lead a 3-person student productivity startup with ₹10,000 left and 7 days until launch. Beta users are complaining about usability. Save the launch!',
    briefing:
      'Your app "StudyPulse" helps Class 10–12 students plan revision. Beta feedback just came in: 42% quit during onboarding, support inbox has 65 tickets, and your 3 teammates (Aarav: Frontend, Diya: Design, Kabir: Growth) await your call.',
    simulation: {
      hookAlert: 'LAUNCH CRISIS: 42% Beta User Drop-Off',
      hookHeadline: '7 Days. ₹10,000 Left. 3 Teammates Waiting on Your Call.',
      stakesSummary:
        'StudyPulse launches in 7 days. Right now customers complain onboarding feels confusing and slow on older phones. You must investigate, manage cash & days, coordinate Aarav, Diya, and Kabir, and reach launch day with a stable, trusted product.',
      sceneType: 'startup_warroom',
      initialVars: {
        budget: 10000,
        daysLeft: 7,
        trust: 45,
        morale: 70,
        stability: 50,
      },
      meters: [
        { key: 'budget', label: 'Budget', prefix: '₹', min: 0, max: 10000, goodDirection: 'up', accent: 'amber' },
        { key: 'daysLeft', label: 'Days Left', unit: 'd', min: 0, max: 7, goodDirection: 'up', accent: 'cyan' },
        { key: 'trust', label: 'Customer Trust', unit: '%', min: 0, max: 100, goodDirection: 'up', accent: 'emerald' },
        { key: 'morale', label: 'Team Morale', unit: '%', min: 0, max: 100, goodDirection: 'up', accent: 'purple' },
        { key: 'stability', label: 'Stability', unit: '%', min: 0, max: 100, goodDirection: 'up', accent: 'cyan' },
      ],
      npcs: [
        {
          id: 'aarav',
          name: 'Aarav',
          role: 'Technical Lead',
          accentColor: '#22d3ee',
          specialty: 'Stability & mobile performance',
          initialQuote: 'Step 2 PDF parsing is timing out on budget Android phones.',
        },
        {
          id: 'diya',
          name: 'Diya',
          role: 'Designer',
          accentColor: '#c084fc',
          specialty: 'Onboarding & user clarity',
          initialQuote: 'Students don’t even have syllabus PDFs saved on mobile!',
        },
        {
          id: 'kabir',
          name: 'Kabir',
          role: 'Co-Founder',
          accentColor: '#fbbf24',
          specialty: 'Growth, runway & support',
          initialQuote: 'We only have ₹10,000—every rupee needs to protect launch day.',
        },
      ],
      objectives: [
        { id: 'obj-trust', label: 'Customer Trust ≥ 65%', condition: { varMin: { trust: 65 } } },
        { id: 'obj-stab', label: 'Product Stability ≥ 65%', condition: { varMin: { stability: 65 } } },
        { id: 'obj-morale', label: 'Team Morale ≥ 55%', condition: { varMin: { morale: 55 } } },
        { id: 'obj-cash', label: 'Stay Solvent (Budget ≥ ₹0)', condition: { varMin: { budget: 0 } } },
      ],
      startNodeId: 'sc-day1-triage',
      nodes: {
        'sc-day1-triage': {
          id: 'sc-day1-triage',
          title: 'Day 1: Where Do You Investigate First?',
          prompt:
            'Your 3 teammates disagree on what is breaking StudyPulse. Choose your Day 1 move—it will spend real budget/time and shape what you uncover tomorrow.',
          npcPrompt: {
            npcId: 'diya',
            text: 'Before we rewrite code blindly, let’s confirm why 42% of students quit at Step 2.',
          },
          type: 'decision',
          nextNodeId: 'sc-day2-pivot',
          options: [
            {
              id: 'interview-users',
              label: 'Run 5 Live Beta User Calls (₹2,000 • 1 Day)',
              detail: 'Offer small vouchers to watch 5 Class 10–12 students try StudyPulse live.',
              tradeoff: 'Costs ₹2,000 and 1 day upfront, leaving ₹8,000 for fixes & launch.',
              effects: { budget: -2000, daysLeft: -1, trust: 14, morale: 6 },
              setFlags: { discovered_preset_gap: true },
              discoverClue: 'Clue: Students want 1-tap NCERT presets, not PDF upload',
              npcReaction: {
                npcId: 'diya',
                text: 'Huge discovery! 4 out of 5 students didn’t have a syllabus PDF on their phone—1-tap presets will fix the drop-off fast.',
              },
              impactScore: { communication: 12, analytical: 10 },
              evidenceNote: 'Invested ₹2,000 in live user discovery before building',
            },
            {
              id: 'tech-audit',
              label: 'Deep Crash & Latency Audit with Aarav (₹0 • 1 Day)',
              detail: 'Profile Step 2 server logs and test on older 3GB RAM Android phones.',
              tradeoff: 'Saves ₹2,000 cash and boosts stability, though UX copy questions remain.',
              effects: { daysLeft: -1, stability: 18, morale: 4 },
              setFlags: { discovered_crash_bug: true },
              discoverClue: 'Clue: Step 2 memory leak crashes 3GB RAM phones',
              npcReaction: {
                npcId: 'aarav',
                text: 'Found it! Our PDF parser overflows memory on budget phones. Patching this will make the app rock-solid.',
              },
              impactScore: { technical: 12, analytical: 10 },
              evidenceNote: 'Diagnosed mobile memory bottleneck via technical audit',
            },
            {
              id: 'early-hype',
              label: 'Push Campus Teaser Ads Immediately (₹3,000 • 1 Day)',
              detail: 'Build waitlist momentum right away while fixing bugs later in the week.',
              tradeoff: 'Drives early signups fast, but sends fresh students into a broken onboarding flow.',
              effects: { budget: -3000, daysLeft: -1, trust: -12, morale: -10 },
              setFlags: { pushed_early_hype: true, hype_backfire: true },
              discoverClue: 'Alert: +180 signups hit broken Step 2 (65 new tickets)',
              npcReaction: {
                npcId: 'kabir',
                text: 'Ouch—we got 180 signups overnight, but most quit on Step 2 and flooded support! We need an urgent rescue.',
              },
              impactScore: { leadership: 6 },
              evidenceNote: 'Tested growth-first launch and observed onboarding churn impact',
            },
          ],
        },
        'sc-day2-pivot': {
          id: 'sc-day2-pivot',
          title: 'Day 2–4: Execute Your Product Rescue',
          prompt: 'Choose how the team tackles the product bottleneck over the next 2 days.',
          dynamicPrompts: [
            {
              condition: { hasFlags: ['hype_backfire'] },
              alertBanner: 'Inbox Surge: 65 frustrated beta users are waiting on fixes!',
              prompt:
                'Because early ads brought 180 users into broken onboarding, trust dropped to 33%. How do you stabilize the ship over Days 2–4?',
              npcPrompt: {
                npcId: 'kabir',
                text: 'Support is overwhelmed—if we don’t fix onboarding AND calm users now, word-of-mouth will tank.',
              },
            },
            {
              condition: { hasFlags: ['discovered_preset_gap'] },
              alertBanner: 'Unlocked Insight: Users want 1-Tap Class 10/12 Presets',
              prompt:
                'Your user calls revealed why students quit. Diya and Aarav can now build a targeted fix—how do you deploy Days 2–4?',
              npcPrompt: {
                npcId: 'diya',
                text: 'Because we watched real students, I already sketched the 1-tap preset flow!',
              },
            },
            {
              condition: { hasFlags: ['discovered_crash_bug'] },
              alertBanner: 'Unlocked Insight: Step 2 Memory Leak on Budget Androids',
              prompt:
                'Aarav isolated the Step 2 memory crash. Choose how to combine engineering reliability with user clarity over Days 2–4.',
              npcPrompt: {
                npcId: 'aarav',
                text: 'I can patch the crash in 24 hours—should we also simplify the UI flow?',
              },
            },
          ],
          type: 'decision',
          nextNodeId: 'sc-budget-sprint',
          options: [
            {
              id: 'ship-targeted-presets',
              label: 'Ship 1-Tap Subject Presets + Lightweight UI (₹1,000 • 2 Days)',
              detail: 'Replace mandatory PDF upload with instant CBSE/ICSE/State subject presets.',
              tradeoff: 'Requires 2 full build days, leaving less time for promo graphics.',
              availableIf: { hasFlags: ['discovered_preset_gap'], varMin: { budget: 1000 } },
              unavailableReason: 'Requires user-call insight (Run Beta User Calls on Day 1) & ₹1,000.',
              effects: { budget: -1000, daysLeft: -2, trust: 22, stability: 14, morale: 8 },
              npcReaction: {
                npcId: 'diya',
                text: 'Onboarding completion just jumped from 58% to 89%! Removing PDF friction made all the difference.',
              },
              impactScore: { creativity: 10, analytical: 10 },
              evidenceNote: 'Translated user research directly into 1-tap preset onboarding',
            },
            {
              id: 'ship-crash-hotfix',
              label: 'Deploy Mobile Memory Hotfix + Simplified Upload (₹1,000 • 2 Days)',
              detail: 'Aarav eliminates the 3GB RAM crash and adds a skip-for-now button.',
              tradeoff: 'Makes app super reliable, though onboarding still takes 3 steps.',
              availableIf: { hasFlags: ['discovered_crash_bug'], varMin: { budget: 1000 } },
              unavailableReason: 'Requires Technical Audit clue from Day 1 & ₹1,000.',
              effects: { budget: -1000, daysLeft: -2, stability: 22, trust: 16, morale: 6 },
              npcReaction: {
                npcId: 'aarav',
                text: 'Zero crashes across 50 test runs! Trust is climbing back steadily.',
              },
              impactScore: { technical: 10, analytical: 8 },
              evidenceNote: 'Shipped targeted crash hotfix with safe skip fallback',
            },
            {
              id: 'emergency-triage',
              label: 'All-Hands Emergency Fix + Honest Apology Email (₹1,500 • 2 Days)',
              detail: 'Pause all promo, reply personally to all 65 tickets, and ship a clean preset flow.',
              tradeoff: 'Heavy 2-day sprint lowers morale slightly, but rescues customer trust.',
              availableIf: { hasFlags: ['hype_backfire'], varMin: { budget: 1500 } },
              unavailableReason: 'Only triggered during an inbox surge crisis.',
              effects: { budget: -1500, daysLeft: -2, trust: 26, stability: 18, morale: -4 },
              setFlags: { hype_backfire: false },
              npcReaction: {
                npcId: 'kabir',
                text: 'Tough 48 hours, but 40 users wrote back thanking us for being honest and fixing it fast!',
              },
              impactScore: { leadership: 12, communication: 10 },
              evidenceNote: 'Recovered from premature launch surge via transparent crisis triage',
            },
            {
              id: 'general-polish',
              label: 'General Onboarding Redesign & Bug Cleanup (₹2,000 • 2 Days)',
              detail: 'Trim extra form fields and patch common UI glitches across the app.',
              tradeoff: 'Solid all-round improvement, though slightly pricier without a narrow clue.',
              effects: { budget: -2000, daysLeft: -2, trust: 12, stability: 12, morale: 2 },
              npcReaction: {
                npcId: 'aarav',
                text: 'The flow is noticeably cleaner now—let’s allocate our remaining cash carefully.',
              },
              impactScore: { analytical: 7, leadership: 6 },
              evidenceNote: 'Executed balanced general redesign & stability cleanup',
            },
          ],
        },
        'sc-budget-sprint': {
          id: 'sc-budget-sprint',
          title: 'Day 5: Allocate Remaining Cash Before Launch',
          prompt:
            'Invest your remaining rupees across engineering hardening, beta re-testing, and launch outreach. Notice your sliders dynamically cap at your actual cash left!',
          npcPrompt: {
            npcId: 'kabir',
            text: 'Remember: running out of cash before launch hurts morale, and skipping stability hurts reviews.',
          },
          type: 'allocation',
          unit: '₹',
          budgetVar: 'budget',
          requireFullAllocation: false,
          nextNodeId: 'sc-day6-ranking',
          buckets: [
            {
              id: 'eng_hardening',
              label: 'Automated Error Monitoring & Speed Patch',
              description: '+4% Stability per ₹1,000 invested',
              min: 0,
              max: 5000,
              step: 1000,
              effectsPerStep: { stability: 4 },
            },
            {
              id: 'beta_retest',
              label: 'Beta User Re-Testing & Support Care',
              description: '+4% Trust & +2% Morale per ₹1,000 invested',
              min: 0,
              max: 5000,
              step: 1000,
              effectsPerStep: { trust: 4, morale: 2 },
            },
            {
              id: 'campus_launch',
              label: 'Campus Launch Posters & Club Shoutouts',
              description: '+2% Trust & +2% Morale per ₹1,000 invested',
              min: 0,
              max: 5000,
              step: 1000,
              effectsPerStep: { trust: 2, morale: 2 },
            },
          ],
          allocationDefaultNpcReaction: {
            npcId: 'kabir',
            text: 'Budget locked in! Now let’s align everyone’s final 48-hour sprint order.',
          },
        },
        'sc-day6-ranking': {
          id: 'sc-day6-ranking',
          title: 'Day 6: Final 48-Hour Team Priority Order',
          prompt:
            'Rank what the 3-person team does FIRST (#1) over the final 2 days before going public.',
          dynamicPrompts: [
            {
              condition: { varMax: { stability: 59 } },
              alertBanner: 'Warning: Product Stability is still below 60%!',
              prompt:
                'Stability is risky right now. Decide which priority goes #1 in the final 48 hours.',
            },
          ],
          type: 'ranking',
          nextNodeId: 'sc-kabir-comms',
          items: [
            {
              id: 'qa-lockdown',
              label: 'Aarav: Final stress-test & zero-crash verification on Android',
              context: 'Protects Stability (+8%) and avoids Day-1 outages.',
            },
            {
              id: 'user-winback',
              label: 'Diya + Kabir: Invite angry beta users back to test the new flow',
              context: 'Boosts Customer Trust (+8%) and Team Morale (+4%).',
            },
            {
              id: 'promo-push',
              label: 'Kabir: Finalize launch reel & referral reward badge',
              context: 'Boosts launch buzz (+4% Trust, +4% Morale).',
            },
          ],
          rankingEffects: [
            {
              topItemId: 'qa-lockdown',
              effects: { daysLeft: -2, stability: 8, morale: 2 },
              npcReaction: {
                npcId: 'aarav',
                text: 'Stress test passed under 500 simulated students! Ready for launch.',
              },
              evidenceNote: 'Put reliability first during final 48-hour launch lockdown',
            },
            {
              topItemId: 'user-winback',
              effects: { daysLeft: -2, trust: 8, morale: 4 },
              npcReaction: {
                npcId: 'diya',
                text: 'Seeing returning beta users smile gave the whole team fresh energy!',
              },
              evidenceNote: 'Prioritized winning back early frustrated beta users',
            },
            {
              topItemId: 'promo-push',
              effects: { daysLeft: -2, trust: 4, morale: 4 },
              npcReaction: {
                npcId: 'kabir',
                text: 'Launch deck and referral badge are crisp and ready for campus clubs!',
              },
              evidenceNote: 'Prioritized launch visibility in the final sprint',
            },
          ],
        },
        'sc-kabir-comms': {
          id: 'sc-kabir-comms',
          title: 'Day 7 Morning: Reply to Co-Founder Kabir',
          prompt:
            'Before hitting "Publish", Kabir messages you asking why you made the trade-offs you chose this week. Send a short reply to align the team.',
          npcPrompt: {
            npcId: 'kabir',
            text: 'We’re minutes from launch! What’s our core lesson from this week’s trade-offs?',
          },
          type: 'comms',
          commsChannel: '#launch-war-room',
          commsRecipient: 'Kabir (Co-Founder)',
          commsPlaceholder: 'Reply to Kabir in your own words...',
          commsMinLength: 18,
          commsStarterChips: [
            'I prioritized fixing real user friction first because',
            'Balancing our ₹10,000 cash meant',
            'Next week we should monitor',
          ],
        },
      },
      outcomeRules: [
        {
          tier: 'Mission Success',
          condition: {
            varMin: { trust: 65, stability: 65, morale: 55, budget: 0 },
          },
          headline: 'StudyPulse Launched Cleanly & Won Student Trust!',
          accomplished: [
            'Kept StudyPulse solvent while raising Customer Trust and Stability above 65%.',
            'Aligned Aarav, Diya, and Kabir around real evidence instead of guesswork.',
            'Turned an onboarding crisis into a reliable product launch.',
          ],
          differently: [
            'Compare how a Tech-First audit vs. User-Interview path changes remaining cash.',
            'Try keeping a ₹1,000+ reserve buffer for unexpected post-launch server spikes.',
          ],
          xpMultiplier: 1.15,
        },
        {
          tier: 'Partial Success',
          condition: {
            varMin: { trust: 50, stability: 50, budget: 0 },
          },
          headline: 'StudyPulse Launched with Valuable Lessons — Room to Strengthen!',
          accomplished: [
            'Got StudyPulse live within the 7-day window without running out of cash.',
            'Stabilized core experience enough for early student adopters.',
          ],
          differently: [
            'Investigating the root cause on Day 1 unlocks targeted fixes that raise Trust & Stability much faster.',
            'Allocating slightly more cash to beta re-testing or error monitoring pushes metrics above 65%.',
          ],
          xpMultiplier: 1.0,
        },
        {
          tier: 'Mission Setback',
          headline: 'Rough Launch Week — Critical Founder Trade-Offs Uncovered!',
          accomplished: [
            'Experienced firsthand how premature promotion or under-tested flows strain support and morale.',
            'Gathered real diagnostic evidence about product vs. growth sequencing.',
          ],
          differently: [
            'Pause marketing until onboarding friction and crash bugs are resolved.',
            'Use Day 1 discovery (user calls or technical audit) to unlock higher-impact Day 2 fixes.',
          ],
          xpMultiplier: 0.85,
        },
      ],
    },
    steps: [
      {
        id: 'sc-investigate',
        type: 'branching',
        title: '1. Choose What to Investigate First',
        prompt:
          'It is Day 1 morning. Where do you focus your first 4 hours before assigning the team?',
        scenarioData: [
          'Telemetry: 42% of new users drop off at Step 2 ("Upload full syllabus PDF").',
          'Reviews: "Looks cool, but took me 8 minutes just to see today’s tasks!"',
          'Cash remaining: ₹10,000 | Team: 3 people | Launch: 7 days.',
        ],
        options: [
          {
            id: 'watch-users',
            label: 'Interview 5 Beta Users & Watch Onboarding Drop-Offs',
            detail: 'Discover why students abandon Step 2 before writing any code.',
            tradeoff: 'Uses half of Day 1 without shipping code, but ensures you fix the real bottleneck.',
            impactScore: { communication: 12, analytical: 10 },
            consequenceText:
              'You discovered students didn’t have PDFs on their phones—they just wanted 1-tap subject presets! Fixing the right problem saved 3 wasted days.',
          },
          {
            id: 'cut-features',
            label: 'Immediately Rewrite Onboarding & Skip Interviews',
            detail: 'Tell Aarav and Diya to simplify the UI based on your instincts.',
            tradeoff: 'Faster start on Day 1, but risks missing hidden user confusion.',
            impactScore: { leadership: 9, technical: 6 },
            consequenceText:
              'The UI looked cleaner by Day 3, though a quick user check later revealed copy labels were still confusing first-time visitors.',
          },
        ],
      },
      {
        id: 'sc-budget',
        type: 'allocation',
        title: '2. Allocate Your ₹10,000 Rescue Budget',
        prompt:
          'You have exactly ₹10,000 left for the final week. Allocate it across usability fixes, user testing, and launch momentum.',
        unit: '₹',
        totalBudget: 10000,
        buckets: [
          {
            id: 'ux_sprint',
            label: 'Usability Prototyping & Tooling',
            description: 'Quick UI kit, icons & crash monitoring for onboarding fix.',
            min: 0,
            max: 7000,
            step: 1000,
          },
          {
            id: 'user_testing',
            label: 'Beta User Rewards & Feedback Calls',
            description: '₹200 gift vouchers for 10 students to test the revised flow live.',
            min: 0,
            max: 5000,
            step: 1000,
          },
          {
            id: 'launch_ads',
            label: 'Launch Day Campus Promotion',
            description: 'Posters & student community shoutouts once UX is fixed.',
            min: 0,
            max: 6000,
            step: 1000,
          },
        ],
      },
      {
        id: 'sc-team',
        type: 'ranking',
        title: '3. Prioritize Team Responsibilities (Days 2–6)',
        prompt:
          'Order the team’s top sprint priorities from #1 (Immediate Focus) to #3 (Later in Week).',
        items: [
          {
            id: 'preset-onboarding',
            label: 'Aarav + Diya: Replace PDF upload with 1-tap Class 10/12 presets',
            context: 'Directly removes the 42% drop-off barrier.',
          },
          {
            id: 'kabir-support',
            label: 'Kabir: Reply to the 65 beta tickets & invite 10 users back to re-test',
            context: 'Turns angry early users into loyal advocates.',
          },
          {
            id: 'launch-deck',
            label: 'All: Polish launch landing page & referral badge',
            context: 'Amplifies growth once the product actually works smoothly.',
          },
        ],
        idealOrder: ['preset-onboarding', 'kabir-support', 'launch-deck'],
      },
      {
        id: 'sc-response',
        type: 'text',
        title: '4. Day 5 Consequence & Stakeholder Response',
        prompt:
          'On Day 5, Kabir warns that delaying promo ads means Day-1 signups might be 200 instead of 500, while onboarding completion jumped from 58% to 89%. Write a 2–3 sentence decision note to your co-founder explaining why fixing usability first was (or wasn’t) worth the trade-off.',
        placeholder: 'Explain retention vs. raw signups in your own words...',
        minLength: 20,
        guidingQuestions: [
          'What happens if you spend money bringing 500 users into a broken onboarding?',
        ],
      },
    ],
  },
  {
    id: 'campus-market-launch',
    worldId: 'business_empire',
    title: 'Campus FinTech Balance',
    subtitle: 'Unit Economics & Trust Strategy',
    difficulty: 'Challenger',
    estimatedMinutes: 4,
    xpReward: 215,
    careerTags: ['Finance', 'Product Strategy', 'Marketing'],
    roleSimulated: 'Product & Finance Strategist',
    description:
      'A student pocket-money tracker wants to grow responsibly without predatory fees or burning cash. Solve the unit economics puzzle and pick a sustainable revenue path.',
    briefing:
      'Every active student costs ₹18/month in server and UPI verification fees. Right now the app earns ₹0/month. Investors want a clear path to sustainability.',
    steps: [
      {
        id: 'cml-puzzle',
        type: 'puzzle',
        title: '1. Solve the Unit Economics Puzzle',
        prompt:
          'Inspect the monthly numbers below. Which option makes the app financially healthy WITHOUT hurting student trust?',
        clues: [
          'Cost per active student = ₹18/month.',
          'Option A (Hidden late fees): Earns ₹35/user, but 60% churn & viral backlash.',
          'Option B (Optional ₹49/mo Pro Insights + Bank Partner Literacy Grant ₹12/active user): 15% convert to Pro.',
          'Math check for Option B per 100 users: (15 × ₹49) + (100 × ₹12) = ₹735 + ₹1,200 = ₹1,935 vs ₹1,800 cost.',
        ],
        options: [
          {
            id: 'opt-b',
            label: 'Option B: Free Core + Optional Pro + Literacy Grant (+₹135 net per 100 users)',
            explanation:
              '₹1,935 revenue covers the ₹1,800 cost across 100 users while keeping core tools free and building long-term trust.',
            isOptimal: true,
          },
          {
            id: 'opt-a',
            label: 'Option A: Hidden Fees (Highest short-term cash)',
            explanation:
              'Predatory fees destroy trust rapidly in student communities, killing organic referrals.',
            isOptimal: false,
          },
          {
            id: 'opt-c',
            label: 'Cut server cost by turning off data backups',
            explanation:
              'Financial apps cannot compromise reliability or data integrity.',
            isOptimal: false,
          },
        ],
      },
      {
        id: 'cml-branching',
        type: 'branching',
        title: '2. Choose Growth Channel',
        prompt:
          'How do you earn your first 1,000 loyal student users ethically?',
        options: [
          {
            id: 'campus-clubs',
            label: 'Partner with Commerce & Coding Clubs for Live Budget Challenges',
            detail: 'Host 7-day campus savings challenges with transparent rules.',
            tradeoff: 'Takes personal coordination per college, but builds high word-of-mouth trust.',
            impactScore: { leadership: 11, communication: 11 },
            consequenceText:
              'Three colleges ran the 7-day challenge, generating 740 organic signups with a 78% week-2 retention rate.',
          },
          {
            id: 'flash-cashback',
            label: 'Offer ₹50 Cashback Per Referral Sign-Up',
            detail: 'Pay students to invite friends immediately.',
            tradeoff: 'Explosive signups, but burns ₹50,000 quickly on users who quit after claiming cash.',
            impactScore: { analytical: 6, leadership: 7 },
            consequenceText:
              'Signups spiked overnight, yet 68% became inactive once cashback ended—forcing a quick strategy pivot.',
          },
        ],
      },
      {
        id: 'cml-text',
        type: 'text',
        title: '3. Ethical Finance Pitch',
        prompt:
          'Write 2 sentences explaining why trust is a financial product’s most valuable asset.',
        placeholder: 'Write your executive insight...',
        minLength: 20,
        guidingQuestions: ['Why is retention cheaper and healthier than constant hype?'],
      },
    ],
  },
];

export const CORE_MISSIONS: Mission[] = BASE_CORE_MISSIONS.map((m) => ({
  ...m,
  simulation: m.simulation || EXTRA_REACTIVE_SIMULATIONS[m.id],
}));
