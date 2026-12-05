import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Lightbulb,
  Loader2,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type {
  AttributeKey,
  DifficultyRating,
  EnjoymentRating,
  Mission,
  MissionRecord,
  MissionStep,
  ReactiveSimulationConfig,
  SimNode,
  SimOutcomeResult,
  SimState,
} from '@shared/types';
import { WORLDS } from '@/data/worlds';
import { useGame } from '@/context/GameContext';
import { trackEvent } from '@/engine/analytics';
import { soundEngine } from '@/engine/sound';
import {
  applyAllocationStep,
  applyDecisionOption,
  applyPuzzleStep,
  applyRankingStep,
  createInitialSimState,
  evaluateCondition,
  evaluateOutcome,
  formatMeterValue,
  resolveNodeContent,
} from '@/engine/simulationEngine';
import { NovaOrb } from './visuals/AvatarArt';
import { SimSceneVisuals } from './visuals/SimSceneVisuals';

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

  if (!activeMission) {
    const completedMap = new Map(
      state.completedMissions.map((m) => [m.missionId, m])
    );
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
              Career Simulation Engine
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              Playable Career Simulations
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Step into reactive scenarios—every decision shifts live resources, team morale, and
              outcomes.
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
            const rec = completedMap.get(m.id);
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
                    {rec
                      ? `${rec.bestOutcomeTier || rec.outcomeTier || 'Completed'}`
                      : 'Unexplored'}
                  </span>
                  <button
                    onClick={() => launchMission(m.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-heading font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {rec ? 'Replay Strategy' : 'Start Simulation'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const isReplay = state.completedMissions.some((m) => m.missionId === activeMission.id);

  if (activeMission.simulation) {
    return (
      <ReactiveMissionSession
        key={activeMission.id}
        mission={activeMission}
        simConfig={activeMission.simulation}
        isReplay={isReplay}
        onExit={() =>
          navigate('world_map', { worldId: activeMission.worldId, missionId: null })
        }
        onReplay={() => launchMission(activeMission.id)}
        onSubmit={submitMissionCompletion}
        isNovaBusy={isNovaBusy}
        onLaunchNext={(nextId) => launchMission(nextId)}
        onGoProfile={() => navigate('character_profile', { missionId: null })}
      />
    );
  }

  // Backward-compatible fallback for NOVA dynamically generated custom missions
  return (
    <LegacyMissionSession
      key={activeMission.id}
      mission={activeMission}
      onExit={() =>
        navigate('world_map', { worldId: activeMission.worldId, missionId: null })
      }
      onSubmit={submitMissionCompletion}
      isNovaBusy={isNovaBusy}
      onLaunchNext={(nextId) => launchMission(nextId)}
      onGoProfile={() => navigate('character_profile', { missionId: null })}
    />
  );
};

// =========================================================================
// REACTIVE STATE-DRIVEN SIMULATION SESSION
// =========================================================================
interface ReactiveProps {
  mission: Mission;
  simConfig: ReactiveSimulationConfig;
  isReplay: boolean;
  onExit: () => void;
  onReplay: () => void;
  onSubmit: (params: {
    mission: Mission;
    decisions: Record<string, unknown>;
    writtenResponse: string;
    enjoyment: EnjoymentRating;
    difficultyFeedback: DifficultyRating;
    attributeGains: Partial<Record<AttributeKey, number>>;
    evidenceNotes: Partial<Record<AttributeKey, string>>;
    outcomeTier?: SimOutcomeResult['tier'];
    initialWorldState?: Record<string, number>;
    finalWorldState?: Record<string, number>;
    decisionLog?: SimState['log'];
    evidenceCollected?: string[];
    xpOverride?: number;
  }) => Promise<MissionRecord>;
  isNovaBusy: boolean;
  onLaunchNext: (missionId: string) => void;
  onGoProfile: () => void;
}

const METER_BAR_COLORS: Record<string, string> = {
  cyan: 'from-cyan-400 to-sky-500',
  emerald: 'from-emerald-400 to-teal-500',
  amber: 'from-amber-400 to-orange-500',
  purple: 'from-purple-400 to-fuchsia-500',
  rose: 'from-rose-400 to-pink-500',
};

const ReactiveMissionSession: React.FC<ReactiveProps> = ({
  mission,
  simConfig,
  isReplay,
  onExit,
  onSubmit,
  isNovaBusy,
  onLaunchNext,
  onGoProfile,
}) => {
  const world = WORLDS[mission.worldId];

  const [phase, setPhase] = useState<'hook' | 'playing' | 'debrief' | 'outcome'>('hook');
  const [simState, setSimState] = useState<SimState>(() => createInitialSimState(simConfig));
  const [currentNodeId, setCurrentNodeId] = useState<string>(simConfig.startNodeId);
  const [decisions, setDecisions] = useState<Record<string, unknown>>({});
  const [attrGains, setAttrGains] = useState<Partial<Record<AttributeKey, number>>>({});
  const [evidenceNotes, setEvidenceNotes] = useState<Partial<Record<AttributeKey, string>>>({});
  const [evidenceList, setEvidenceList] = useState<string[]>([]);
  const [activeNpcReaction, setActiveNpcReaction] = useState<{
    npcName: string;
    role: string;
    text: string;
  } | null>(null);

  // Per-node transient selection
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [allocationMap, setAllocationMap] = useState<Record<string, number>>({});
  const [rankingOrder, setRankingOrder] = useState<string[]>([]);
  const [commsText, setCommsText] = useState<string>('');

  // Debrief & Final Outcome
  const [enjoyment, setEnjoyment] = useState<EnjoymentRating>('interesting');
  const [difficultyFeedback, setDifficultyFeedback] = useState<DifficultyRating>('just_right');
  const [outcomeResult, setOutcomeResult] = useState<SimOutcomeResult | null>(null);
  const [completedRecord, setCompletedRecord] = useState<MissionRecord | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const currentNode: SimNode | undefined = simConfig.nodes[currentNodeId];

  // Initialize transient inputs when entering a new node
  useEffect(() => {
    if (phase !== 'playing' || !currentNode) return;
    setSelectedOptionId(null);

    if (currentNode.type === 'allocation' && currentNode.buckets) {
      const totalAvail = currentNode.budgetVar
        ? Math.max(0, simState.vars[currentNode.budgetVar] ?? 0)
        : currentNode.fixedBudget ?? 0;
      const init: Record<string, number> = {};
      let remaining = totalAvail;
      currentNode.buckets.forEach((b) => {
        const cap = Math.min(b.max, remaining);
        const aligned = Math.floor(cap / b.step) * b.step;
        const val = Math.max(b.min, Math.min(aligned, Math.round((totalAvail / currentNode.buckets!.length) / b.step) * b.step));
        const safe = Math.min(val, remaining);
        init[b.id] = safe;
        remaining = Math.max(0, remaining - safe);
      });
      setAllocationMap(init);
    }

    if (currentNode.type === 'ranking' && currentNode.items) {
      setRankingOrder(currentNode.items.map((i) => i.id));
    }

    if (currentNode.type === 'comms') {
      setCommsText('');
    }
  }, [phase, currentNodeId, currentNode, simState.vars]);

  const resetForReplay = () => {
    soundEngine.playClick();
    setSimState(createInitialSimState(simConfig));
    setCurrentNodeId(simConfig.startNodeId);
    setDecisions({});
    setAttrGains({});
    setEvidenceNotes({});
    setEvidenceList([]);
    setActiveNpcReaction(null);
    setOutcomeResult(null);
    setCompletedRecord(null);
    setPhase('hook');
  };

  const mergeGains = (
    gains: Partial<Record<AttributeKey, number>>,
    note?: string
  ) => {
    setAttrGains((prev) => {
      const next = { ...prev };
      (Object.keys(gains) as AttributeKey[]).forEach((k) => {
        next[k] = (next[k] || 0) + (gains[k] || 0);
      });
      return next;
    });
    if (note) {
      setEvidenceList((prev) => [...prev, note]);
      setEvidenceNotes((prev) => {
        const next = { ...prev };
        (Object.keys(gains) as AttributeKey[]).forEach((k) => {
          if (!next[k]) next[k] = note;
        });
        return next;
      });
    }
  };

  const advanceNode = (nextId?: string) => {
    if (nextId && simConfig.nodes[nextId]) {
      setCurrentNodeId(nextId);
    } else {
      setPhase('debrief');
    }
  };

  const handleConfirmNode = () => {
    if (!currentNode) return;
    soundEngine.playAdvance();
    trackEvent('mission_decision_made', {
      missionId: mission.id,
      nodeId: currentNode.id,
      nodeType: currentNode.type,
    });

    if (currentNode.type === 'decision' && currentNode.options) {
      const opt = currentNode.options.find((o) => o.id === selectedOptionId);
      if (!opt) return;
      const res = applyDecisionOption(simState, currentNode, opt, simConfig);
      setSimState(res.nextState);
      setDecisions((prev) => ({ ...prev, [currentNode.id]: opt.id }));
      mergeGains(res.impactScore, res.evidenceNote);
      if (opt.npcReaction) {
        const npc = simConfig.npcs.find((n) => n.id === opt.npcReaction?.npcId);
        if (npc) {
          setActiveNpcReaction({ npcName: npc.name, role: npc.role, text: opt.npcReaction.text });
        }
      }
      advanceNode(res.nextNodeId);
      return;
    }

    if (currentNode.type === 'puzzle' && currentNode.puzzleOptions) {
      const opt = currentNode.puzzleOptions.find((o) => o.id === selectedOptionId);
      if (!opt) return;
      const res = applyPuzzleStep(simState, currentNode, opt, simConfig);
      setSimState(res.nextState);
      setDecisions((prev) => ({ ...prev, [currentNode.id]: opt.id }));
      mergeGains(res.impactScore, res.evidenceNote);
      if (opt.npcReaction) {
        const npc = simConfig.npcs.find((n) => n.id === opt.npcReaction?.npcId);
        if (npc) {
          setActiveNpcReaction({ npcName: npc.name, role: npc.role, text: opt.npcReaction.text });
        }
      }
      advanceNode(res.nextNodeId);
      return;
    }

    if (currentNode.type === 'allocation') {
      const res = applyAllocationStep(simState, currentNode, allocationMap, simConfig);
      setSimState(res.nextState);
      setDecisions((prev) => ({ ...prev, [currentNode.id]: allocationMap }));
      mergeGains(res.impactScore, res.evidenceNote);
      if (currentNode.allocationDefaultNpcReaction) {
        const npc = simConfig.npcs.find(
          (n) => n.id === currentNode.allocationDefaultNpcReaction?.npcId
        );
        if (npc) {
          setActiveNpcReaction({
            npcName: npc.name,
            role: npc.role,
            text: currentNode.allocationDefaultNpcReaction.text,
          });
        }
      }
      advanceNode(res.nextNodeId);
      return;
    }

    if (currentNode.type === 'ranking') {
      const res = applyRankingStep(simState, currentNode, rankingOrder, simConfig);
      setSimState(res.nextState);
      setDecisions((prev) => ({ ...prev, [currentNode.id]: rankingOrder }));
      mergeGains(res.impactScore, res.evidenceNote);
      const topEffect = currentNode.rankingEffects?.find(
        (r) => r.topItemId === rankingOrder[0]
      );
      if (topEffect) {
        const npc = simConfig.npcs.find((n) => n.id === topEffect.npcReaction.npcId);
        if (npc) {
          setActiveNpcReaction({
            npcName: npc.name,
            role: npc.role,
            text: topEffect.npcReaction.text,
          });
        }
      }
      advanceNode(res.nextNodeId);
      return;
    }

    if (currentNode.type === 'comms') {
      setDecisions((prev) => ({ ...prev, [currentNode.id]: commsText }));
      mergeGains(
        { communication: 12 },
        `Communicated strategy clearly to ${currentNode.commsRecipient || 'team'}`
      );
      advanceNode(currentNode.nextNodeId);
    }
  };

  const handleFinishMission = async () => {
    setSubmitError(null);
    const computed = evaluateOutcome(simState, simConfig, mission.xpReward, evidenceList);
    setOutcomeResult(computed);

    try {
      const record = await onSubmit({
        mission,
        decisions,
        writtenResponse: commsText,
        enjoyment,
        difficultyFeedback,
        attributeGains: attrGains,
        evidenceNotes,
        outcomeTier: computed.tier,
        initialWorldState: computed.initialVars,
        finalWorldState: computed.finalVars,
        decisionLog: computed.keyDecisions,
        evidenceCollected: computed.evidenceCollected,
        xpOverride: computed.xpEarned,
      });
      setCompletedRecord(record);
      setPhase('outcome');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to analyze mission');
    }
  };

  // -----------------------------------------------------------------------
  // PHASE 1: CRISIS HOOK (Sets stakes before first click)
  // -----------------------------------------------------------------------
  if (phase === 'hook') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-5"
      >
        <div className="flex items-center justify-between">
          <button
            onClick={onExit}
            className="px-3.5 py-2 rounded-xl rpg-panel text-slate-300 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {world.name}
          </button>
          <span className={`px-3 py-1 rounded-full text-xs border ${world.badgeClass}`}>
            {world.name} • {mission.roleSimulated}
          </span>
        </div>

        <div className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              {simConfig.hookAlert}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {mission.title}
            </h1>
            <p className="text-base text-cyan-200 font-heading font-semibold">
              {simConfig.hookHeadline}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">{simConfig.stakesSummary}</p>
          </div>

          {isReplay && (
            <div className="p-3.5 rounded-2xl bg-purple-950/35 border border-purple-500/35 text-xs text-purple-200">
              <strong>Replay Mode:</strong> You&apos;ve already completed this mission. Explore a
              different strategy to see alternate outcomes and NOVA feedback (XP &amp; attribute
              totals won&apos;t double-count).
            </div>
          )}

          {/* Starting Resources & Objectives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                Starting Simulation State
              </div>
              <div className="grid grid-cols-2 gap-2">
                {simConfig.meters.map((m) => (
                  <div key={m.key} className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                    <div className="text-[10px] text-slate-400">{m.label}</div>
                    <div className="font-display font-bold text-sm text-white">
                      {formatMeterValue(m, simConfig.initialVars[m.key] ?? 0)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Win Objectives
              </div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {simConfig.objectives.map((obj) => (
                  <li key={obj.id} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{obj.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => {
                soundEngine.playAdvance();
                setPhase('playing');
              }}
              className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-extrabold text-sm flex items-center gap-2 shadow-xl shadow-emerald-500/20 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Enter Simulation
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // -----------------------------------------------------------------------
  // PHASE 4: OUTCOME + NOVA ANALYSIS SCREEN
  // -----------------------------------------------------------------------
  if (phase === 'outcome' && outcomeResult && completedRecord) {
    const { analysis } = completedRecord;
    const tierBadge =
      outcomeResult.tier === 'Mission Success'
        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
        : outcomeResult.tier === 'Partial Success'
        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
        : 'border-rose-400/50 bg-rose-500/20 text-rose-200';

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl mx-auto space-y-5"
      >
        <div className="rpg-panel rpg-panel-glow-emerald rounded-3xl p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-2 ${tierBadge}`}>
                {outcomeResult.tier}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {outcomeResult.headline}
              </h1>
              <p className="text-xs text-slate-400 mt-1">{mission.title}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-display font-bold text-sm flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-300" />
                {completedRecord.xpEarned > 0
                  ? `+${completedRecord.xpEarned} XP`
                  : 'Replay Run (0 XP)'}
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                {analysis.mode === 'live' ? 'LIVE GEMINI AI' : 'DEMO AI SIMULATION'}
              </span>
            </div>
          </div>

          {outcomeResult.tier === 'Mission Setback' && (
            <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-400/35 text-xs text-indigo-200 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <span>
                A setback in a simulation never means a career isn&apos;t for you—professionals
                learn fastest from tough trade-offs. Try replaying with a different strategy below!
              </span>
            </div>
          )}

          {/* Initial vs Final World State Comparison */}
          <div className="space-y-2">
            <h2 className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
              Initial vs. Final World State
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {simConfig.meters.map((m) => {
                const startVal = outcomeResult.initialVars[m.key] ?? 0;
                const endVal = outcomeResult.finalVars[m.key] ?? 0;
                const diff = endVal - startVal;
                return (
                  <div key={m.key} className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800">
                    <div className="text-[10px] text-slate-400">{m.label}</div>
                    <div className="font-display font-bold text-base text-white mt-0.5">
                      {formatMeterValue(m, endVal)}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Started: {formatMeterValue(m, startVal)}{' '}
                      {diff !== 0 && (
                        <span className={diff > 0 ? 'text-emerald-300' : 'text-amber-300'}>
                          ({diff > 0 ? '+' : ''}
                          {diff.toLocaleString()})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Accomplished vs Differently */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
                What You Accomplished
              </div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {outcomeResult.accomplished.map((a, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                What Could Be Approached Differently
              </div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {outcomeResult.differently.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Decision History & Evidence Collected */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
                Key Decisions & Shifts
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {outcomeResult.keyDecisions.map((entry, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <div className="font-semibold text-white">{entry.choiceLabel}</div>
                    <div className="text-[11px] text-cyan-300 mt-0.5">{entry.stateSummary}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider text-purple-300 font-semibold">
                Evidence Collected for Your Profile
              </div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {outcomeResult.evidenceCollected.map((ev, i) => (
                  <li key={i}>• {ev}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-300 pt-2 border-t border-slate-800">
                {analysis.selfReportedVsDemonstrated}
              </p>
            </div>
          </div>

          {/* NOVA Debrief & Next Actions */}
          <div className="rounded-2xl bg-slate-900/95 border border-cyan-500/30 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <NovaOrb size={40} />
              <div>
                <div className="text-xs font-semibold text-cyan-300">
                  NOVA Game Master Analysis
                </div>
                <p className="text-sm text-slate-200 mt-0.5">{analysis.novaComment}</p>
                <p className="text-xs text-slate-400 mt-1">{analysis.recommendedReason}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                onClick={resetForReplay}
                className="px-3.5 py-2.5 rounded-xl border border-slate-700 text-slate-200 hover:text-white text-xs font-heading font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Alternate Strategy
              </button>
              <button
                onClick={onGoProfile}
                className="px-3.5 py-2.5 rounded-xl border border-cyan-500/40 text-cyan-200 text-xs font-heading font-semibold cursor-pointer"
              >
                Profile
              </button>
              <button
                onClick={() => onLaunchNext(analysis.recommendedNextMissionId)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-heading font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Next Mission
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // -----------------------------------------------------------------------
  // LIVE SIMULATION HUD + ACTIVE NODE OR DEBRIEF
  // -----------------------------------------------------------------------
  const resolved = currentNode ? resolveNodeContent(currentNode, simState) : null;
  const npcSpeaker = resolved?.npcPrompt
    ? simConfig.npcs.find((n) => n.id === resolved.npcPrompt?.npcId)
    : undefined;

  const isNodeValid = () => {
    if (!currentNode) return false;
    if (currentNode.type === 'decision' || currentNode.type === 'puzzle') {
      return Boolean(selectedOptionId);
    }
    if (currentNode.type === 'allocation' && currentNode.buckets) {
      const cap = currentNode.budgetVar
        ? Math.max(0, simState.vars[currentNode.budgetVar] ?? 0)
        : currentNode.fixedBudget ?? 0;
      const used = Object.values(allocationMap).reduce((a, b) => a + b, 0);
      return used <= cap && (!currentNode.requireFullAllocation || used === cap);
    }
    if (currentNode.type === 'ranking') {
      return rankingOrder.length > 0;
    }
    if (currentNode.type === 'comms') {
      return commsText.trim().length >= (currentNode.commsMinLength ?? 15);
    }
    return true;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onExit}
          className="px-3.5 py-2 rounded-xl rpg-panel text-slate-300 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Simulation
        </button>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs border ${world.badgeClass}`}>
            {mission.title}
          </span>
          {isReplay && (
            <span className="px-2.5 py-1 rounded-full text-[10px] bg-purple-500/20 border border-purple-400/35 text-purple-200 font-semibold">
              Replay Mode
            </span>
          )}
        </div>
      </div>

      {/* Live World-State Meters */}
      <div className="rpg-panel rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {simConfig.meters.map((m) => {
            const val = simState.vars[m.key] ?? 0;
            const pct = Math.max(0, Math.min(100, ((val - m.min) / Math.max(1, m.max - m.min)) * 100));
            return (
              <div key={m.key} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 truncate">{m.label}</span>
                  <span className="font-display font-bold text-white">
                    {formatMeterValue(m, val)}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${METER_BAR_COLORS[m.accent]} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Objectives Checklist */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
          {simConfig.objectives.map((obj) => {
            const met = evaluateCondition(obj.condition, simState);
            return (
              <span
                key={obj.id}
                className={`px-2.5 py-1 rounded-full text-[10px] border inline-flex items-center gap-1 ${
                  met
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400'
                }`}
              >
                <CheckCircle2 className={`w-3 h-3 ${met ? 'text-emerald-400' : 'text-slate-600'}`} />
                {obj.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Visual Environment + Active NPC Reaction */}
      <SimSceneVisuals
        sceneType={simConfig.sceneType}
        simState={simState}
        npcs={simConfig.npcs}
        activeNpcReaction={activeNpcReaction}
      />

      {/* Active Node OR Post-Mission Self-Reflection */}
      <AnimatePresence mode="wait">
        {phase === 'playing' && currentNode && resolved && (
          <motion.div
            key={currentNode.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-5 sm:p-6 space-y-5"
          >
            {resolved.alertBanner && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/35 text-xs text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{resolved.alertBanner}</span>
              </div>
            )}

            <div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-white">
                {currentNode.title}
              </h2>
              <p className="text-sm text-slate-200 mt-1 leading-relaxed">{resolved.prompt}</p>
            </div>

            {npcSpeaker && resolved.npcPrompt && (
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700 text-xs text-slate-200 flex items-start gap-2.5">
                <span
                  className="px-2 py-0.5 rounded-md font-bold text-slate-950 shrink-0"
                  style={{ backgroundColor: npcSpeaker.accentColor }}
                >
                  {npcSpeaker.name}
                </span>
                <span>&ldquo;{resolved.npcPrompt.text}&rdquo;</span>
              </div>
            )}

            {/* DECISION CARDS */}
            {currentNode.type === 'decision' && currentNode.options && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {currentNode.options.map((opt) => {
                  const available = evaluateCondition(opt.availableIf, simState);
                  const selected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedOptionId(opt.id);
                      }}
                      className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between ${
                        !available
                          ? 'border-slate-800/70 bg-slate-950/50 opacity-50 cursor-not-allowed'
                          : selected
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10 cursor-pointer'
                          : 'border-slate-800 bg-slate-900/75 hover:border-slate-600 cursor-pointer'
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
                      <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px]">
                        {!available && opt.unavailableReason ? (
                          <span className="text-rose-300">{opt.unavailableReason}</span>
                        ) : (
                          <span className="text-amber-300/90">Trade-off: {opt.tradeoff}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* PUZZLE CLUES + DIAGNOSTIC OPTIONS */}
            {currentNode.type === 'puzzle' && currentNode.clues && currentNode.puzzleOptions && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#040817] border border-cyan-500/25 p-4 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Live Evidence & Logs
                  </div>
                  {currentNode.clues.map((clue, idx) => (
                    <div key={idx} className="text-xs font-mono text-slate-200">
                      [{idx + 1}] {clue}
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {currentNode.puzzleOptions.map((opt) => {
                    const selected = selectedOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedOptionId(opt.id);
                        }}
                        className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                          selected
                            ? 'border-cyan-400 bg-cyan-500/15'
                            : 'border-slate-800 bg-slate-900/75 hover:border-slate-600'
                        }`}
                      >
                        <div className="font-heading font-semibold text-sm text-white">
                          {opt.label}
                        </div>
                        {selected && (
                          <div className="text-xs mt-1.5 text-cyan-200">{opt.explanation}</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DYNAMIC RESOURCE ALLOCATION */}
            {currentNode.type === 'allocation' &&
              currentNode.buckets &&
              (() => {
                const cap = currentNode.budgetVar
                  ? Math.max(0, simState.vars[currentNode.budgetVar] ?? 0)
                  : currentNode.fixedBudget ?? 0;
                const used = Object.values(allocationMap).reduce((a, b) => a + b, 0);
                const left = cap - used;
                const unit = currentNode.unit || '';

                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                      <span className="text-xs font-semibold text-slate-300">
                        Available: {unit === '₹' ? '₹' : ''}
                        {cap.toLocaleString()} {unit !== '₹' ? unit : ''}
                      </span>
                      <span
                        className={`text-sm font-display font-bold ${
                          left >= 0 ? 'text-emerald-300' : 'text-rose-400'
                        }`}
                      >
                        {left === 0
                          ? 'Fully Allocated ✓'
                          : left > 0
                          ? `${unit === '₹' ? '₹' : ''}${left.toLocaleString()} ${
                              unit !== '₹' ? unit : ''
                            } unspent`
                          : `Over limit by ${Math.abs(left).toLocaleString()}`}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {currentNode.buckets.map((bucket) => {
                        const val = allocationMap[bucket.id] ?? bucket.min;
                        const maxSlider = Math.min(bucket.max, cap);
                        return (
                          <div
                            key={bucket.id}
                            className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-heading font-semibold text-sm text-white">
                                  {bucket.label}
                                </div>
                                <div className="text-xs text-slate-400">{bucket.description}</div>
                              </div>
                              <span className="font-display font-bold text-cyan-300 text-base">
                                {unit === '₹' ? '₹' : ''}
                                {val.toLocaleString()} {unit !== '₹' ? unit : ''}
                              </span>
                            </div>

                            <input
                              type="range"
                              min={bucket.min}
                              max={Math.max(bucket.min, maxSlider)}
                              step={bucket.step}
                              value={Math.min(val, Math.max(bucket.min, maxSlider))}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setAllocationMap((prev) => ({ ...prev, [bucket.id]: v }));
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

            {/* PRIORITY RANKING */}
            {currentNode.type === 'ranking' && currentNode.items && (
              <div className="space-y-2.5">
                {rankingOrder.map((itemId, idx) => {
                  const item = currentNode.items!.find((i) => i.id === itemId);
                  if (!item) return null;
                  const move = (dir: -1 | 1) => {
                    const t = idx + dir;
                    if (t < 0 || t >= rankingOrder.length) return;
                    soundEngine.playClick();
                    const copy = [...rankingOrder];
                    [copy[idx], copy[t]] = [copy[t], copy[idx]];
                    setRankingOrder(copy);
                  };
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
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => move(-1)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-200 cursor-pointer"
                          aria-label="Move priority up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === rankingOrder.length - 1}
                          onClick={() => move(1)}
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
            )}

            {/* IN-WORLD ROLEPLAY TEAM COMMS */}
            {currentNode.type === 'comms' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold">
                  <MessageSquare className="w-4 h-4" />
                  <span>
                    {currentNode.commsChannel || 'Team Comms'} → To:{' '}
                    {currentNode.commsRecipient || 'Team'}
                  </span>
                </div>

                {currentNode.commsStarterChips && (
                  <div className="flex flex-wrap gap-1.5">
                    {currentNode.commsStarterChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          setCommsText((prev) =>
                            prev.trim().length === 0 ? `${chip} ` : `${prev.trim()} ${chip} `
                          )
                        }
                        className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-200 hover:bg-purple-500/25 text-xs cursor-pointer"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={3}
                  value={commsText}
                  onChange={(e) => setCommsText(e.target.value)}
                  placeholder={currentNode.commsPlaceholder || 'Write your team reply...'}
                  className="w-full p-4 rounded-2xl bg-slate-950/85 border border-slate-700 focus:border-cyan-400 outline-none text-sm text-white"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Tap a starter above or write directly in your own words</span>
                  <span>
                    {commsText.trim().length} / {currentNode.commsMinLength ?? 15}+ chars
                  </span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                disabled={!isNodeValid()}
                onClick={handleConfirmNode}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {currentNode.type === 'comms' ? 'Send Message & Finish' : 'Execute Decision'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'debrief' && (
          <motion.div
            key="debrief"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rpg-panel rpg-panel-glow-purple rounded-3xl p-6 space-y-5"
          >
            <div className="flex items-center gap-3">
              <NovaOrb size={38} />
              <div>
                <h2 className="font-heading text-xl font-bold text-white">
                  Simulation Complete — Quick Pulse Check
                </h2>
                <p className="text-xs text-slate-400">
                  Your strategy choices are locked! Share how the experience felt so NOVA separates
                  interest from skill.
                </p>
              </div>
            </div>

            <div>
              <span className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                How did this role feel to you?
              </span>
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
                    className={`py-3 px-3 rounded-xl border text-xs font-heading font-semibold cursor-pointer ${
                      enjoyment === item.id
                        ? 'border-purple-400 bg-purple-500/20 text-purple-100'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-heading font-semibold text-slate-200 mb-2">
                Difficulty balance
              </span>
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
                    className={`py-3 px-3 rounded-xl border text-xs font-heading font-semibold cursor-pointer ${
                      difficultyFeedback === item.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
                {submitError}
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                disabled={isNovaBusy}
                onClick={handleFinishMission}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-bold text-sm flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isNovaBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Evaluating Outcome & NOVA Debrief...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Reveal Mission Outcome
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

// =========================================================================
// LEGACY STEP RUNNER (Preserved for NOVA dynamically generated missions)
// =========================================================================
interface LegacyProps {
  mission: Mission;
  onExit: () => void;
  onSubmit: ReactiveProps['onSubmit'];
  isNovaBusy: boolean;
  onLaunchNext: (missionId: string) => void;
  onGoProfile: () => void;
}

const LegacyMissionSession: React.FC<LegacyProps> = ({
  mission,
  onExit,
  onSubmit,
  isNovaBusy,
  onLaunchNext,
  onGoProfile,
}) => {
  const world = WORLDS[mission.worldId];
  const totalSteps = mission.steps.length;
  const [stepIndex, setStepIndex] = useState(0);
  const [decisions, setDecisions] = useState<Record<string, unknown>>({});
  const [enjoyment, setEnjoyment] = useState<EnjoymentRating>('interesting');
  const [difficultyFeedback, setDifficultyFeedback] = useState<DifficultyRating>('just_right');
  const [completedRecord, setCompletedRecord] = useState<MissionRecord | null>(null);

  const currentStep: MissionStep | undefined = mission.steps[stepIndex];

  const handleFinish = async () => {
    const textStep = mission.steps.find((s) => s.type === 'text');
    const writtenResponse = textStep ? String(decisions[textStep.id] || '') : '';
    const record = await onSubmit({
      mission,
      decisions,
      writtenResponse,
      enjoyment,
      difficultyFeedback,
      attributeGains: { analytical: 10, creativity: 8, communication: 10 },
      evidenceNotes: { analytical: `Completed custom mission "${mission.title}"` },
    });
    setCompletedRecord(record);
    setStepIndex(totalSteps + 1);
  };

  if (stepIndex === totalSteps + 1 && completedRecord) {
    return (
      <div className="max-w-3xl mx-auto rpg-panel rpg-panel-glow-emerald rounded-3xl p-6 space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">{mission.title} Complete</h1>
        <p className="text-sm text-slate-200">{completedRecord.analysis.novaComment}</p>
        <div className="flex gap-3">
          <button
            onClick={onGoProfile}
            className="px-4 py-2 rounded-xl border border-slate-700 text-xs text-white cursor-pointer"
          >
            View Profile
          </button>
          <button
            onClick={() => onLaunchNext(completedRecord.analysis.recommendedNextMissionId)}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Next Recommended Mission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <button onClick={onExit} className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Back to {world.name}
      </button>
      <div className="rpg-panel rounded-3xl p-6 space-y-4">
        <h1 className="font-display text-xl font-bold text-white">{mission.title}</h1>
        <p className="text-xs text-slate-300">{mission.briefing}</p>

        {currentStep?.type === 'puzzle' && (
          <div className="space-y-3">
            <p className="text-sm text-white font-semibold">{currentStep.prompt}</p>
            {currentStep.clues.map((c, i) => (
              <div key={i} className="text-xs font-mono text-cyan-200">• {c}</div>
            ))}
            {currentStep.options.map((o) => (
              <button
                key={o.id}
                onClick={() => setDecisions((p) => ({ ...p, [currentStep.id]: o.id }))}
                className={`w-full text-left p-3 rounded-xl border text-xs cursor-pointer ${
                  decisions[currentStep.id] === o.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-800 text-slate-300'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}

        {currentStep?.type === 'branching' && (
          <div className="space-y-3">
            <p className="text-sm text-white font-semibold">{currentStep.prompt}</p>
            {currentStep.options.map((o) => (
              <button
                key={o.id}
                onClick={() => setDecisions((p) => ({ ...p, [currentStep.id]: o.id }))}
                className={`w-full text-left p-3 rounded-xl border text-xs cursor-pointer ${
                  decisions[currentStep.id] === o.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-800 text-slate-300'
                }`}
              >
                <div className="font-bold">{o.label}</div>
                <div className="text-slate-400 mt-1">{o.detail}</div>
              </button>
            ))}
          </div>
        )}

        {currentStep?.type === 'text' && (
          <div className="space-y-2">
            <p className="text-sm text-white font-semibold">{currentStep.prompt}</p>
            <textarea
              rows={3}
              value={String(decisions[currentStep.id] || '')}
              onChange={(e) => setDecisions((p) => ({ ...p, [currentStep.id]: e.target.value }))}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
        )}

        {stepIndex === totalSteps && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-white">Enjoyment & Difficulty</p>
            <div className="flex gap-2 flex-wrap">
              {(['loved', 'interesting', 'neutral', 'challenging'] as const).map((e) => (
                <button
                  key={e}
                  onClick={() => setEnjoyment(e)}
                  className={`px-3 py-1.5 rounded-xl border text-xs cursor-pointer ${
                    enjoyment === e ? 'border-purple-400 bg-purple-500/20 text-white' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {e}
                </button>
              ))}
              {(['too_easy', 'just_right', 'too_hard'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficultyFeedback(d)}
                  className={`px-3 py-1.5 rounded-xl border text-xs cursor-pointer ${
                    difficultyFeedback === d ? 'border-cyan-400 bg-cyan-500/20 text-white' : 'border-slate-800 text-slate-400'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          {stepIndex < totalSteps ? (
            <button
              onClick={() => setStepIndex((i) => i + 1)}
              className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              disabled={isNovaBusy}
              onClick={handleFinish}
              className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {isNovaBusy ? 'Analyzing...' : 'Complete Mission'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
