import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Compass,
  Lightbulb,
  Loader2,
  Play,
  Sparkles,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import type {
  AttributeKey,
  DifficultyRating,
  EnjoymentRating,
  Mission,
  MissionRecord,
  MissionStep,
} from '@shared/types';
import { WORLDS } from '@/data/worlds';
import { useGame } from '@/context/GameContext';
import { soundEngine } from '@/engine/sound';
import { NovaOrb } from './visuals/AvatarArt';

export const MissionRunnerScreen: React.FC = () => {
  const {
    state,
    allMissions,
    launchMission,
    submitMissionCompletion,
    navigate,
    isNovaBusy,
  } = useGame();

  const activeMission: Mission | undefined = allMissions.find(
    (m) => m.id === state.activeMissionId
  );

  // If no mission is actively loaded, show mission launcher directory
  if (!activeMission) {
    const completedSet = new Set(state.completedMissions.map((m) => m.missionId));
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
              Career Simulation Engine
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              Active & Available Missions
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Select any simulation below to step into a real-world professional challenge.
            </p>
          </div>
          <button
            onClick={() => navigate('world_map')}
            className="px-4 py-2.5 rounded-xl rpg-panel border-cyan-400/30 text-cyan-300 text-xs font-heading font-semibold flex items-center gap-2 cursor-pointer self-start"
          >
            <Compass className="w-4 h-4" />
            Open World Map
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allMissions.map((m) => {
            const world = WORLDS[m.worldId];
            const done = completedSet.has(m.id);
            return (
              <div
                key={m.id}
                className="rpg-panel rounded-2xl p-5 flex flex-col justify-between border hover:border-cyan-400/45 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] border ${world.badgeClass}`}>
                      {world.name}
                    </span>
                    <span className="text-xs font-semibold text-amber-300">+{m.xpReward} XP</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white">{m.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {m.roleSimulated} • ~{m.estimatedMinutes} min
                  </p>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{m.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-emerald-300 font-medium">
                    {done ? 'Completed' : 'Unexplored'}
                  </span>
                  <button
                    onClick={() => launchMission(m.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-heading font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {done ? 'Replay' : 'Start Simulation'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <PlayableMissionSession
      key={activeMission.id}
      mission={activeMission}
      onExit={() => navigate('world_map', { worldId: activeMission.worldId, missionId: null })}
      onSubmit={submitMissionCompletion}
      isNovaBusy={isNovaBusy}
      onLaunchNext={(nextId) => launchMission(nextId)}
      onGoProfile={() => navigate('character_profile', { missionId: null })}
    />
  );
};

interface SessionProps {
  mission: Mission;
  onExit: () => void;
  onSubmit: (params: {
    mission: Mission;
    decisions: Record<string, unknown>;
    writtenResponse: string;
    enjoyment: EnjoymentRating;
    difficultyFeedback: DifficultyRating;
    attributeGains: Partial<Record<AttributeKey, number>>;
    evidenceNotes: Partial<Record<AttributeKey, string>>;
  }) => Promise<MissionRecord>;
  isNovaBusy: boolean;
  onLaunchNext: (missionId: string) => void;
  onGoProfile: () => void;
}

const PlayableMissionSession: React.FC<SessionProps> = ({
  mission,
  onExit,
  onSubmit,
  isNovaBusy,
  onLaunchNext,
  onGoProfile,
}) => {
  const world = WORLDS[mission.worldId];
  const totalSteps = mission.steps.length;

  const [stepIndex, setStepIndex] = useState(0); // 0..totalSteps-1, then totalSteps = feedback, totalSteps+1 = completed
  const [decisions, setDecisions] = useState<Record<string, unknown>>({});
  const [enjoyment, setEnjoyment] = useState<EnjoymentRating>('interesting');
  const [difficultyFeedback, setDifficultyFeedback] = useState<DifficultyRating>('just_right');
  const [completedRecord, setCompletedRecord] = useState<MissionRecord | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Initialize default allocation & ranking states when stepping
  useEffect(() => {
    const step = mission.steps[stepIndex];
    if (!step) return;
    if (step.type === 'allocation' && !decisions[step.id]) {
      const initial: Record<string, number> = {};
      let running = 0;
      step.buckets.forEach((b, idx) => {
        if (idx === step.buckets.length - 1) {
          initial[b.id] = Math.max(b.min, Math.min(b.max, step.totalBudget - running));
        } else {
          const share =
            Math.round((step.totalBudget / step.buckets.length) / b.step) * b.step;
          const clamped = Math.max(b.min, Math.min(b.max, share));
          initial[b.id] = clamped;
          running += clamped;
        }
      });
      setDecisions((prev) => ({ ...prev, [step.id]: initial }));
    }
    if (step.type === 'ranking' && !decisions[step.id]) {
      setDecisions((prev) => ({
        ...prev,
        [step.id]: step.items.map((i) => i.id),
      }));
    }
  }, [stepIndex, mission.steps, decisions]);

  const currentStep: MissionStep | undefined = mission.steps[stepIndex];

  const isCurrentStepValid = (): boolean => {
    if (!currentStep) return true;
    const val = decisions[currentStep.id];
    if (currentStep.type === 'branching' || currentStep.type === 'puzzle') {
      return Boolean(val);
    }
    if (currentStep.type === 'allocation') {
      const map = (val as Record<string, number>) || {};
      const sum = Object.values(map).reduce((a, b) => a + b, 0);
      return sum === currentStep.totalBudget;
    }
    if (currentStep.type === 'ranking') {
      return Array.isArray(val) && val.length === currentStep.items.length;
    }
    if (currentStep.type === 'text') {
      return typeof val === 'string' && val.trim().length >= currentStep.minLength;
    }
    return true;
  };

  const computeAttributeGains = () => {
    const gains: Partial<Record<AttributeKey, number>> = {};
    const notes: Partial<Record<AttributeKey, string>> = {};
    const addGain = (k: AttributeKey, amt: number, note: string) => {
      gains[k] = (gains[k] || 0) + amt;
      if (!notes[k]) notes[k] = note;
    };

    mission.steps.forEach((step) => {
      const val = decisions[step.id];
      if (step.type === 'branching') {
        const chosen = step.options.find((o) => o.id === val);
        if (chosen) {
          (Object.keys(chosen.impactScore) as AttributeKey[]).forEach((k) => {
            addGain(
              k,
              chosen.impactScore[k] || 8,
              `Selected "${chosen.label}" in ${mission.title}`
            );
          });
        }
      } else if (step.type === 'puzzle') {
        const chosen = step.options.find((o) => o.id === val);
        addGain(
          mission.worldId === 'medical_kingdom' ? 'research' : 'analytical',
          chosen?.isOptimal ? 14 : 7,
          chosen?.isOptimal
            ? `Diagnosed root cause accurately in "${mission.title}"`
            : `Investigated clues in "${mission.title}"`
        );
        if (mission.worldId === 'tech_city') {
          addGain('technical', chosen?.isOptimal ? 10 : 6, `Analyzed system logic in "${mission.title}"`);
        }
      } else if (step.type === 'allocation') {
        addGain(
          mission.worldId === 'creative_realm' ? 'creativity' : 'analytical',
          9,
          `Balanced constrained resources (${step.totalBudget} ${step.unit}) in "${mission.title}"`
        );
        if (mission.worldId === 'business_empire') {
          addGain('leadership', 8, `Managed team/budget trade-offs in "${mission.title}"`);
        }
      } else if (step.type === 'ranking') {
        addGain('analytical', 8, `Prioritized action sequence in "${mission.title}"`);
        if (mission.worldId === 'creative_realm') {
          addGain('creativity', 8, `Sequenced story/visitor experience in "${mission.title}"`);
        }
      } else if (step.type === 'text') {
        addGain(
          'communication',
          11,
          `Articulated decision rationale in "${mission.title}"`
        );
      }
    });

    return { gains, notes };
  };

  const handleFinishMission = async () => {
    setSubmitError(null);
    const textStep = mission.steps.find((s) => s.type === 'text');
    const writtenResponse = textStep ? String(decisions[textStep.id] || '') : '';
    const { gains, notes } = computeAttributeGains();

    try {
      const record = await onSubmit({
        mission,
        decisions,
        writtenResponse,
        enjoyment,
        difficultyFeedback,
        attributeGains: gains,
        evidenceNotes: notes,
      });
      setCompletedRecord(record);
      setStepIndex(totalSteps + 1);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit mission');
    }
  };

  // Completion Celebration View
  if (stepIndex === totalSteps + 1 && completedRecord) {
    const { analysis } = completedRecord;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <div className="rpg-panel rpg-panel-glow-emerald rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-300" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-emerald-300 font-semibold">
                  Simulation Complete • {world.name}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {mission.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-display font-bold flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-300" />
                +{completedRecord.xpEarned} XP
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                {analysis.mode === 'live' ? 'LIVE GEMINI AI' : 'DEMO AI SIMULATION'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold mb-1.5">
                Consequences of Your Decisions
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {analysis.consequencesSummary}
              </p>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                <strong className="text-slate-200">Trade-offs:</strong> {analysis.tradeoffsExplained}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <div className="text-xs uppercase tracking-wider text-purple-300 font-semibold mb-1.5">
                What You Learned
              </div>
              <ul className="space-y-2 text-sm text-slate-200">
                {analysis.whatYouLearned.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Demonstrated Skills vs Self-Reported Preferences */}
          <div className="mt-5 rounded-2xl bg-indigo-950/35 border border-indigo-500/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
                Demonstrated Skills vs. Self-Reported Enjoyment
              </span>
              <div className="flex flex-wrap gap-1.5">
                {analysis.demonstratedSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {analysis.selfReportedVsDemonstrated}
            </p>
          </div>

          {/* NOVA Recommendation */}
          <div className="mt-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <NovaOrb size={40} />
              <div>
                <div className="text-xs font-semibold text-cyan-300">
                  NOVA Game Master • Next Recommendation
                </div>
                <p className="text-sm text-slate-200 mt-0.5">{analysis.novaComment}</p>
                <p className="text-xs text-slate-400 mt-1">{analysis.recommendedReason}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                onClick={onGoProfile}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-200 hover:text-white text-xs font-heading font-semibold cursor-pointer"
              >
                View Updated Profile
              </button>
              <button
                onClick={() => onLaunchNext(analysis.recommendedNextMissionId)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-heading font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Next Recommended Mission
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Mission HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="px-3.5 py-2 rounded-xl rpg-panel text-slate-300 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {world.name}
        </button>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs border ${world.badgeClass}`}>
            {world.name}
          </span>
          <span className="px-3 py-1 rounded-full text-xs bg-amber-500/15 border border-amber-400/30 text-amber-200 font-semibold">
            Reward: +{mission.xpReward} XP
          </span>
        </div>
      </div>

      {/* Mission Briefing Banner */}
      <div className="rpg-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-cyan-400 font-semibold">
              Role: {mission.roleSimulated}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              {mission.title}
            </h1>
          </div>
          <div className="text-xs font-heading text-slate-300">
            Phase {Math.min(stepIndex + 1, totalSteps + 1)} of {totalSteps + 1}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 bg-slate-900/75 border border-slate-800 rounded-2xl p-3.5 leading-relaxed">
          <strong className="text-cyan-300">Situation Briefing:</strong> {mission.briefing}
        </p>

        {/* Progress Dots */}
        <div className="flex gap-2 mt-4">
          {Array.from({ length: totalSteps + 1 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                idx < stepIndex
                  ? 'bg-emerald-400'
                  : idx === stepIndex
                  ? 'bg-cyan-400'
                  : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Active Step Content */}
      <AnimatePresence mode="wait">
        {stepIndex < totalSteps && currentStep && (
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 space-y-5"
          >
            <div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-white">
                {currentStep.title}
              </h2>
              <p className="text-sm text-slate-300 mt-1">{currentStep.prompt}</p>
            </div>

            {/* TYPE 1: BRANCHING */}
            {currentStep.type === 'branching' && (
              <div className="space-y-4">
                {currentStep.scenarioData && (
                  <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-1">
                    {currentStep.scenarioData.map((line, i) => (
                      <div key={i} className="text-xs font-mono text-cyan-200">
                        • {line}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentStep.options.map((opt) => {
                    const selected = decisions[currentStep.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDecisions((prev) => ({ ...prev, [currentStep.id]: opt.id }));
                        }}
                        className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between cursor-pointer ${
                          selected
                            ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                            : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <div className="font-heading font-bold text-sm text-white">
                            {opt.label}
                          </div>
                          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                            {opt.detail}
                          </p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-amber-300/90">
                          Trade-off: {opt.tradeoff}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {Boolean(decisions[currentStep.id]) && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-emerald-950/30 border border-emerald-500/35 p-3.5 text-xs text-emerald-200"
                  >
                    <strong>Immediate Consequence:</strong>{' '}
                    {
                      currentStep.options.find((o) => o.id === decisions[currentStep.id])
                        ?.consequenceText
                    }
                  </motion.div>
                )}
              </div>
            )}

            {/* TYPE 2: PUZZLE */}
            {currentStep.type === 'puzzle' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#040817] border border-cyan-500/25 p-4 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Telemetry & Clues
                  </div>
                  {currentStep.clues.map((clue, idx) => (
                    <div key={idx} className="text-xs font-mono text-slate-200">
                      [{idx + 1}] {clue}
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {currentStep.options.map((opt) => {
                    const selected = decisions[currentStep.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDecisions((prev) => ({ ...prev, [currentStep.id]: opt.id }));
                        }}
                        className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                          selected
                            ? opt.isOptimal
                              ? 'border-emerald-400 bg-emerald-500/15'
                              : 'border-amber-400 bg-amber-500/15'
                            : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                        }`}
                      >
                        <div className="font-heading font-semibold text-sm text-white">
                          {opt.label}
                        </div>
                        {selected && (
                          <div className="text-xs mt-2 text-slate-200 leading-relaxed">
                            {opt.isOptimal ? '✓ Spot-on diagnosis: ' : 'Insight: '}
                            {opt.explanation}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TYPE 3: RESOURCE ALLOCATION */}
            {currentStep.type === 'allocation' && (() => {
              const alloc = (decisions[currentStep.id] as Record<string, number>) || {};
              const used = Object.values(alloc).reduce((a, b) => a + b, 0);
              const remaining = currentStep.totalBudget - used;

              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                    <span className="text-xs font-semibold text-slate-300">
                      Total Budget: {currentStep.unit === '₹' ? '₹' : ''}
                      {currentStep.totalBudget.toLocaleString()} {currentStep.unit !== '₹' ? currentStep.unit : ''}
                    </span>
                    <span
                      className={`text-sm font-display font-bold ${
                        remaining === 0
                          ? 'text-emerald-300'
                          : remaining > 0
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {remaining === 0
                        ? 'Fully Allocated ✓'
                        : remaining > 0
                        ? `${remaining.toLocaleString()} ${currentStep.unit} unallocated`
                        : `Over budget by ${Math.abs(remaining).toLocaleString()}`}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {currentStep.buckets.map((bucket) => {
                      const val = alloc[bucket.id] ?? bucket.min;
                      return (
                        <div
                          key={bucket.id}
                          className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-heading font-semibold text-sm text-white">
                                {bucket.label}
                              </div>
                              <div className="text-xs text-slate-400">{bucket.description}</div>
                            </div>
                            <span className="font-display font-bold text-cyan-300 text-base">
                              {currentStep.unit === '₹' ? '₹' : ''}
                              {val.toLocaleString()}{' '}
                              {currentStep.unit !== '₹' ? currentStep.unit : ''}
                            </span>
                          </div>

                          <input
                            type="range"
                            min={bucket.min}
                            max={bucket.max}
                            step={bucket.step}
                            value={val}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              setDecisions((prev) => ({
                                ...prev,
                                [currentStep.id]: {
                                  ...(prev[currentStep.id] as Record<string, number>),
                                  [bucket.id]: nextVal,
                                },
                              }));
                            }}
                            className="w-full accent-cyan-400 cursor-pointer"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* TYPE 4: RANKING */}
            {currentStep.type === 'ranking' && (() => {
              const order =
                (decisions[currentStep.id] as string[]) ||
                currentStep.items.map((i) => i.id);

              const moveItem = (idx: number, dir: -1 | 1) => {
                const target = idx + dir;
                if (target < 0 || target >= order.length) return;
                soundEngine.playClick();
                const copy = [...order];
                [copy[idx], copy[target]] = [copy[target], copy[idx]];
                setDecisions((prev) => ({ ...prev, [currentStep.id]: copy }));
              };

              return (
                <div className="space-y-2.5">
                  {order.map((itemId, idx) => {
                    const item = currentStep.items.find((i) => i.id === itemId);
                    if (!item) return null;
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-display font-bold text-sm flex items-center justify-center shrink-0">
                            #{idx + 1}
                          </span>
                          <div>
                            <div className="font-heading font-semibold text-sm text-white">
                              {item.label}
                            </div>
                            <div className="text-xs text-slate-400">{item.context}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                            aria-label="Move priority up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === order.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                            aria-label="Move priority down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* TYPE 5: SHORT WRITTEN RESPONSE */}
            {currentStep.type === 'text' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {currentStep.guidingQuestions.map((gq) => (
                    <span
                      key={gq}
                      className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs"
                    >
                      Tip: {gq}
                    </span>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={String(decisions[currentStep.id] || '')}
                  onChange={(e) =>
                    setDecisions((prev) => ({ ...prev, [currentStep.id]: e.target.value }))
                  }
                  placeholder={currentStep.placeholder}
                  className="w-full p-4 rounded-2xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 outline-none text-sm text-white leading-relaxed"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>NOVA reads your reasoning—no need for formal essays!</span>
                  <span>
                    {String(decisions[currentStep.id] || '').trim().length} /{' '}
                    {currentStep.minLength}+ chars
                  </span>
                </div>
              </div>
            )}

            {/* Step Navigation */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 disabled:opacity-30 text-xs font-heading font-semibold cursor-pointer"
              >
                Previous Step
              </button>

              <button
                type="button"
                disabled={!isCurrentStepValid()}
                onClick={() => {
                  soundEngine.playAdvance();
                  setStepIndex((i) => i + 1);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {stepIndex === totalSteps - 1 ? 'Review & Reflect' : 'Lock Decision'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* POST-MISSION SELF-REFLECTION STEP */}
        {stepIndex === totalSteps && (
          <motion.div
            key="reflection"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            className="rpg-panel rpg-panel-glow-purple rounded-3xl p-6 space-y-6"
          >
            <div className="flex items-center gap-3">
              <NovaOrb size={38} />
              <div>
                <h2 className="font-heading text-xl font-bold text-white">
                  Mission Debrief: How did this feel?
                </h2>
                <p className="text-xs text-slate-400">
                  NOVA separates how much you enjoyed an experience from the skills you demonstrated.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-heading font-semibold text-slate-200 mb-2.5">
                Did you enjoy this simulation?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    { id: 'loved', label: 'Loved it!' },
                    { id: 'interesting', label: 'Interesting' },
                    { id: 'neutral', label: 'Neutral' },
                    { id: 'challenging', label: 'Challenging' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEnjoyment(item.id)}
                    className={`py-3 px-3 rounded-xl border text-xs font-heading font-semibold transition cursor-pointer ${
                      enjoyment === item.id
                        ? 'border-purple-400 bg-purple-500/20 text-purple-100'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-heading font-semibold text-slate-200 mb-2.5">
                How was the difficulty level?
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'too_easy', label: 'Too Easy' },
                    { id: 'just_right', label: 'Just Right' },
                    { id: 'too_hard', label: 'Too Difficult' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDifficultyFeedback(item.id)}
                    className={`py-3 px-3 rounded-xl border text-xs font-heading font-semibold transition cursor-pointer ${
                      difficultyFeedback === item.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {submitError}
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStepIndex(totalSteps - 1)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs font-heading font-semibold cursor-pointer"
              >
                Back to Mission
              </button>

              <button
                type="button"
                disabled={isNovaBusy}
                onClick={handleFinishMission}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-60 cursor-pointer"
              >
                {isNovaBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    NOVA Analyzing Decisions...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Complete Mission & Claim XP
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
