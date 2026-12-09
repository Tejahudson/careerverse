# CareerVerse — AI-Powered Career Exploration RPG

**Tagline:** *Play your future before choosing it.*

CareerVerse transforms career discovery for Indian students (especially ages 15–22 navigating post-Class 10 stream and career choices) from static personality quizzes into an interactive, AI-guided Role-Playing Game.

---

## 1. Problem Statement

Students are frequently asked to choose academic streams and lifelong career paths after Class 10 or Class 12 before they have ever experienced what professionals in those fields actually do day-to-day. Traditional career counselling relies heavily on:
- Static questionnaires and generic personality labels
- One-size-fits-all roadmaps disconnected from a student's real learning time
- Pressure-inducing compatibility percentages or unsupported salary claims

As a result, students choose blindly—either following peer trends or guessing based on textbook marks.

## 2. Proposed Solution

**CareerVerse** flips career counselling into an experiential RPG:
- Students enter **4 futuristic career worlds** (*Technology City*, *Medical Kingdom*, *Creative Realm*, and *Business Empire*) without being locked into any single label.
- Each world features **interactive, beginner-friendly simulations** mimicking real responsibilities (debugging a malfunctioning smart traffic grid, running a controlled botanical research trial, directing a sustainable fashion campaign, or rescuing a startup with ₹10,000, 3 teammates, and 7 days).
- An intelligent AI Game Master named **NOVA** (powered server-side by the Google Gemini API with structured JSON schema validation) connects the entire game—analyzing decisions and written reflections, separating **demonstrated skills** from **self-reported enjoyment**, generating 3 evidence-backed career pathways, building personalized branching **RPG Skill Trees**, and adapting daily/weekly quests whenever a student reports difficulty.

## 3. Unique Value Proposition

- **Gameplay-Driven Discovery:** Skills are inferred from *actual decisions, resource trade-offs, logic puzzles, and written rationale*—never arbitrary scores (unobserved attributes honestly show *"Insufficient evidence"*).
- **Non-Punitive & Exploratory:** Zero penalties for missing days, changing career interests, or reporting that a quest is too difficult.
- **No Fabricated Claims:** Never displays unsupported salary predictions, fabricated compatibility percentages, or clinical psychometric claims.
- **India-Contextualized Pathways:** Grounded in Indian educational realities (Class 10–12 Science/Commerce/Humanities flexibility, NID/UCEED/JEE/NEET/CUET awareness, and ₹-denominated startup/creative scenarios).

## 4. Key Features

1. **Streamlined Onboarding & 3-Stage Journey Tracker:** Enter gameplay in under 30 seconds (Name + Stage + Avatar); favourite subjects & sparks are gathered progressively after Mission 1. A persistent 3-Stage Journey Bar (`Beat 1st Simulation → Explore 2nd World → Unlock Pathways & Skill Tree`) and Mystery Dossier show what unlocks next.
2. **Interactive Career Universe (World Map):** 4 illustrated regions with mission cards, difficulty tiers, completion badges, and exploration insights.
3. **Deterministic Reactive Simulation Engine (8 Core Missions):** All 8 missions run on a state-driven simulation engine (`src/engine/simulationEngine.ts`) featuring live world-state meters (e.g., ₹10,000 budget, Customer Trust, Stability, Morale, Grid Flow), conditional branching & unlocked options, NPC teammate reactions (e.g., *Aarav, Diya, Kabir* in *Startup Crisis*), interactive visual scenes, in-world team comms with thought-starter chips, and 3 meaningful outcomes (*Mission Success*, *Partial Success*, *Mission Setback*) with replay farming protection.
4. **NOVA AI Game Master:** Context-aware mentor persisting onboarding info, mission history, reflections, enjoyment signals, difficulty feedback, and active pathways.
5. **RPG Character Profile & Radar Chart:** 6 exploratory attributes (*Analytical Problem-Solving, Creativity, Communication, Collaboration & Leadership, Technical Curiosity, Research & Observation*) backed by mission evidence logs.
6. **Dynamic Career Recommendations:** Generates 3 evidence-cited pathways that players can **Select**, **Explore**, or **Reject**.
7. **Interactive Career Skill Tree:** Visual SVG Bezier node graph with `Locked`, `Available`, `In Progress`, and `Completed` states, prerequisite unlocking, alternative branches, and practical challenges.
8. **Adaptive Daily Quests, Weekly Boss Missions & Side Quests:** Time-adapted action plans, *"Too Difficult? Adapt Quest"* scaffolding, and clearly labelled sample real-world opportunities (hackathons, workshops, scholarships).
9. **Gamification & Polish:** XP curve, Leveling, 7 Achievements, Explorer Inventory, Framer Motion transitions, Web Audio synthesized RPG sound effects with mute toggle, and LocalStorage persistence.
10. **Instant Demo Mode ("Alex"):** One-click 3-minute guided demonstration journey for judges.

## 5. Architecture

```text
CareerVerse/
├── shared/
│   └── types.ts                 # Shared TypeScript domain models across client & server
├── server/
│   ├── index.ts                 # Express API routes (/api/health, /api/nova/*)
│   ├── geminiClient.ts          # Server-side Gemini REST integration with system prompt
│   ├── schemas.ts               # Zod validation schemas for structured Gemini JSON
│   └── demoFallback.ts          # Clearly labelled deterministic AI simulation fallback
├── src/
│   ├── context/GameContext.tsx  # Persistent RPG state, XP/leveling, NOVA orchestration
│   ├── data/
│   │   ├── worlds.ts              # 4 Career Worlds metadata & coordinates
│   │   ├── missions.ts            # 8 core missions + Startup Crisis reference simulation
│   │   ├── reactiveSimulations.ts # Reactive state-driven configs for the other 7 missions
│   │   └── opportunities.ts       # Clearly labelled sample Side Quest opportunities
│   ├── engine/
│   │   ├── simulationEngine.ts    # Deterministic world-state, branching & outcome engine
│   │   ├── analytics.ts           # Privacy-conscious local playtest telemetry (zero PII)
│   │   ├── progression.ts         # XP thresholds, achievements, attribute rules, Alex preset
│   │   └── sound.ts               # Web Audio API synth RPG sound effects
│   ├── services/novaApi.ts        # Frontend client for server-side NOVA endpoints
│   └── components/                # Modular UI screens, reactive scene visuals, radar & skill tree
├── vite.config.ts
└── package.json
```

### System & Module Graph

```mermaid
flowchart TB
    subgraph ClientUI["Frontend UI Layer - React 19 + TypeScript + Tailwind + Framer Motion"]
        LP["LandingPage.tsx - Start Adventure or Play Demo Alex"]
        OB["OnboardingWizard.tsx - Quick Launch: Name, Stage, Avatar"]
        GL["GameLayout.tsx - 3-Stage Journey Tracker and 9-Screen Nav"]

        AH["AdventureHomeScreen.tsx - Next Step, Mystery Dossier, Progressive Profile"]
        WM["WorldMapScreen.tsx - 4 Career Worlds"]
        MR["MissionRunnerScreen.tsx - Crisis Hook, Live Meters, Comms, Outcomes"]
        SSV["SimSceneVisuals.tsx - Live NPC Cards, Telemetry, SVG Scenes"]
        CP["CharacterProfileScreen.tsx - 6-Axis Recharts Radar and 3 Pathways"]
        ST["SkillTreeScreen.tsx - Interactive SVG Bezier Node Graph"]
        QS["QuestsScreen.tsx - Daily Quests, Boss Missions, Side Quests"]
        SEC["SecondaryScreens.tsx - Achievements, NOVA Chat, Settings Telemetry"]

        LP --> OB
        LP -->|"Play Demo"| GL
        OB --> GL
        GL --> AH
        GL --> WM
        GL --> MR
        MR --> SSV
        GL --> CP
        GL --> ST
        GL --> QS
        GL --> SEC
    end

    subgraph GameCore["Client Deterministic Game & Simulation Engine"]
        GC["GameContext.tsx - Central RPG State and Replay-Safe Updates"]
        SE["simulationEngine.ts - World State, Conditions, Branching, Outcomes"]
        PR["progression.ts - XP Curve, Leveling, 7 Achievements, Attributes"]
        AN["analytics.ts - Privacy-Safe Playtest Funnel and Timers"]
        SFX["sound.ts - Web Audio API Synth SFX"]
        DATA["Data Modules: worlds.ts, missions.ts, reactiveSimulations.ts, opportunities.ts"]
        NAPI["novaApi.ts - Typed Client Fetch Layer"]

        DATA --> SE
        MR <--> SE
        GC <--> PR
        GC --> AN
        GC --> SFX
        WM --> DATA
        QS --> DATA
        GC --> NAPI
    end

    subgraph Storage["Browser Persistence - Zero Backend DB"]
        LS1[("localStorage: careerverse_save_v1")]
        LS2[("localStorage: careerverse_analytics_v1")]
        SS1[("sessionStorage: Step Elapsed Timers")]

        GC <--> LS1
        AN --> LS2
        AN <--> SS1
    end

    subgraph Contracts["Shared Contracts"]
        SH["shared/types.ts - GameState, Mission, ReactiveSimulationConfig, SkillTree"]
    end

    subgraph Backend["Express API Server - server/index.ts on Port 3001"]
        API_H["GET /api/health - Gemini Status and Model"]
        API_AM["POST /api/nova/analyze-mission"]
        API_REC["POST /api/nova/recommendations"]
        API_ST["POST /api/nova/skill-tree"]
        API_Q["POST /api/nova/quests and /api/nova/adapt-quest"]
        API_FM["POST /api/nova/followup-mission"]
        API_CH["POST /api/nova/chat"]

        GC_CLIENT["geminiClient.ts - Server-Side REST Client with 429/503 Retry"]
        ZOD["schemas.ts - Zod Structured JSON Validation"]
        DEMO["demoFallback.ts - Deterministic Demo AI Simulation"]

        API_AM & API_REC & API_ST & API_Q & API_FM & API_CH --> GC_CLIENT
        GC_CLIENT --> ZOD
        ZOD -->|"Valid JSON"| API_AM
        GC_CLIENT -->|"No API Key or Error Fallback"| DEMO
    end

    subgraph ExternalAI["Google Gemini API"]
        GEM["gemini-3.5-flash-lite - Structured JSON Output"]
    end

    NAPI -->|"HTTP JSON /api/*"| API_H
    NAPI -->|"HTTP JSON /api/nova/*"| API_AM
    NAPI -->|"HTTP JSON /api/nova/*"| API_REC
    NAPI -->|"HTTP JSON /api/nova/*"| API_ST
    NAPI -->|"HTTP JSON /api/nova/*"| API_Q
    NAPI -->|"HTTP JSON /api/nova/*"| API_FM
    NAPI -->|"HTTP JSON /api/nova/*"| API_CH

    GC_CLIENT -->|"HTTPS + .env GEMINI_API_KEY"| GEM
    SH -.-> ClientUI
    SH -.-> GameCore
    SH -.-> Backend
```

### Core Gameplay & NOVA Intelligence Loop

```mermaid
sequenceDiagram
    actor Student
    participant UI as MissionRunnerScreen + SimSceneVisuals
    participant Engine as simulationEngine.ts
    participant Context as GameContext.tsx
    participant Server as Express + Zod + Gemini or DemoFallback

    Student->>UI: Launches Mission (e.g. Startup Crisis)
    UI->>Engine: createInitialSimState() -> Crisis Hook and Starting Meters
    loop Each Simulation Node (Decision, Puzzle, Allocation, Ranking, Comms)
        Student->>UI: Chooses action, allocates resources, or replies to NPC
        UI->>Engine: applyDecision / applyAllocation / applyRanking
        Engine-->>UI: Updated World State, Unlocked Clues, Conditional Prompts, NPC Reaction
    end
    Student->>UI: Submits Pulse Check (Enjoyment + Difficulty)
    UI->>Engine: evaluateOutcome() -> Mission Success / Partial Success / Setback
    UI->>Context: submitMissionCompletion(decisions, worldState, outcomeTier, commsText)
    Context->>Server: POST /api/nova/analyze-mission
    alt GEMINI_API_KEY configured & Zod valid
        Server->>Server: Call gemini-3.5-flash-lite + validate with MissionAnalysisSchema
        Server-->>Context: Live NOVA Analysis and Updated Insight (mode: live)
    else Key missing or Gemini unavailable
        Server->>Server: buildDemoMissionAnalysis()
        Server-->>Context: Deterministic Analysis (mode: demo)
    end
    Context->>Context: Award XP (0 duplicate XP on replay), Update Radar Evidence, Unlock Badges
    Context-->>Student: Render Outcome Comparison, Evidence Log, and Next Recommended Action
```

## 6. Technologies Used

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React, Recharts
- **Backend:** Node.js, Express, TypeScript (`tsx`), Zod
- **AI Layer:** Google Gemini API (`gemini-3.5-flash-lite` via server-side REST + `responseMimeType: "application/json"` + Zod schema validation)
- **Persistence & Audio:** Browser `localStorage` + Web Audio API synthesizer

## 7. Local Setup Instructions

### Prerequisites
- Node.js 20+ and npm 10+

### Steps
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Create a `.env` file in the project root:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   *(Optional: omit `GEMINI_API_KEY` to run in clearly labelled Demo AI Simulation mode.)*
3. **Run in development mode (Client + Express API server):**
   ```bash
   npm run dev
   ```
   - Frontend runs at `http://localhost:5173`
   - Backend API runs at `http://localhost:3001` (proxied automatically via `/api/*`)
4. **Typecheck & Production Build:**
   ```bash
   npm run typecheck
   npm run build
   npm run preview
   ```

## 8. Gemini Configuration

CareerVerse keeps your API key strictly server-side (never exposed via `VITE_` variables).
1. Get a free or paid key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Set `GEMINI_API_KEY=your_key_here` in `.env` (and optionally `GEMINI_MODEL=gemini-3.5-flash-lite`).
3. **Graceful Demo Simulation Fallback:** If `GEMINI_API_KEY` is omitted or unreachable, the server automatically activates a clearly badged `[DEMO AI SIMULATION]` mode so the full gameplay loop works cleanly without fabricating live AI status.

## 9. Demonstration Walkthrough (Under 3 Minutes)

1. Click **Play Demo** on the landing page to load **Alex** (Class 10 completed, enjoys Math & Visual Arts, no defined career goal yet).
2. Click **Go Now** or **Browse World Map** → enter **Technology City** and complete **Debug the Future** (inspect sensor clues, allocate 10 patch hours, choose canary vs. instant rollout, write a short note, and submit feedback).
3. Observe the XP toast, Achievement unlock (*First Adventure*), and NOVA's post-mission breakdown.
4. Return to **World Map** → enter **Business Empire** (or **Creative Realm**) and complete **Startup Crisis: 7 Days to Launch** (₹10,000 budget, 3 teammates, priority ranking). Observe *Curious Explorer* unlock.
5. Open **Character Profile** → inspect the 6-axis Recharts radar, evidence log, *"What NOVA has learned about you"*, and click **Generate 3 Career Pathways**.
6. Click **Select & Build Tree** on a pathway → navigate to **Career Skill Tree**, start and complete the first skill node to unlock connected child nodes.
7. Visit **Daily Quests** → click **Too Difficult? Adapt Quest** to watch NOVA shrink and scaffold the quest without penalty, then complete a quest with a brief reflection.

## 10. Prototype Limitations

- **Client-Side Persistence & Telemetry:** Player save state (`careerverse_save_v1`) and privacy-conscious playtest analytics (`careerverse_analytics_v1`, zero PII or raw text) are stored locally in browser `localStorage` rather than a multi-user cloud database.
- **Deterministic Simulation Scope:** World-state variables (e.g., ₹10,000 startup budget, 45% initial trust, 50% stability) are illustrative gameplay parameters designed to teach real trade-offs—never real-world psychometric or financial forecasts.
- **Sample Real-World Opportunities:** The Side Quests section displays clearly labelled sample Indian hackathons, workshops, and scholarships rather than live-scraped external deadlines.
- **Educational Scope:** Medical Kingdom scenarios are intentionally non-clinical and focus on scientific inquiry and biotech logistics.

## 11. Scalability Roadmap

- **Phase 1 (Persistence & Auth):** Migrate `GameState` to PostgreSQL/Supabase with student, parent, and school counsellor views.
- **Phase 2 (Verified Opportunity Feed):** Integrate curated, live-verified Indian scholarship, hackathon, and internship feeds (SIH, INSPIRE, ATL, NID/CUET dates).
- **Phase 3 (Regional Language Support):** Add multilingual NOVA narration and mission translations (Hindi, Tamil, Telugu, Marathi, Bengali).
- **Phase 4 (Multiplayer Boss Sprints):** Allow 3-student teams to collaborate live on weekly startup, coding, and design boss missions.
