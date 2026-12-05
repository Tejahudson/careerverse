import type {
  AttributeKey,
  ReactiveSimulationConfig,
  SimAllocationBucket,
  SimCondition,
  SimLogEntry,
  SimMeterConfig,
  SimNode,
  SimOption,
  SimOutcomeResult,
  SimPuzzleOption,
  SimState,
} from '@shared/types';

export function createInitialSimState(config: ReactiveSimulationConfig): SimState {
  return {
    vars: { ...config.initialVars },
    flags: { ...(config.initialFlags || {}) },
    discoveredClues: [],
    log: [],
  };
}

export function evaluateCondition(
  cond: SimCondition | undefined,
  state: SimState
): boolean {
  if (!cond) return true;

  if (cond.varMin) {
    for (const [k, minVal] of Object.entries(cond.varMin)) {
      if ((state.vars[k] ?? 0) < minVal) return false;
    }
  }
  if (cond.varMax) {
    for (const [k, maxVal] of Object.entries(cond.varMax)) {
      if ((state.vars[k] ?? 0) > maxVal) return false;
    }
  }
  if (cond.hasFlags) {
    for (const flag of cond.hasFlags) {
      if (!state.flags[flag]) return false;
    }
  }
  if (cond.notFlags) {
    for (const flag of cond.notFlags) {
      if (state.flags[flag]) return false;
    }
  }
  return true;
}

function clampVars(
  vars: Record<string, number>,
  meters: SimMeterConfig[]
): Record<string, number> {
  const next = { ...vars };
  for (const m of meters) {
    if (typeof next[m.key] === 'number') {
      next[m.key] = Math.max(m.min, Math.min(m.max, next[m.key]));
    }
  }
  return next;
}

export function formatMeterValue(meter: SimMeterConfig, val: number): string {
  const prefix = meter.prefix || '';
  const unit = meter.unit ? ` ${meter.unit}` : '';
  return `${prefix}${val.toLocaleString()}${unit}`;
}

export function summarizeVarsDiff(
  before: Record<string, number>,
  after: Record<string, number>,
  meters: SimMeterConfig[]
): string {
  const changes: string[] = [];
  for (const m of meters) {
    const diff = (after[m.key] ?? 0) - (before[m.key] ?? 0);
    if (diff !== 0) {
      const sign = diff > 0 ? '+' : '';
      const prefix = m.prefix || '';
      const unit = m.unit ? ` ${m.unit}` : '';
      changes.push(`${m.label}: ${sign}${prefix}${diff.toLocaleString()}${unit}`);
    }
  }
  return changes.length > 0 ? changes.join(' • ') : 'No numeric shift';
}

export function resolveNodeContent(node: SimNode, state: SimState) {
  let prompt = node.prompt;
  let alertBanner = node.alertBanner;
  let npcPrompt = node.npcPrompt;

  if (node.dynamicPrompts) {
    for (const dp of node.dynamicPrompts) {
      if (evaluateCondition(dp.condition, state)) {
        prompt = dp.prompt;
        if (dp.alertBanner) alertBanner = dp.alertBanner;
        if (dp.npcPrompt) npcPrompt = dp.npcPrompt;
        break;
      }
    }
  }

  return { prompt, alertBanner, npcPrompt };
}

export function applyDecisionOption(
  state: SimState,
  node: SimNode,
  option: SimOption,
  config: ReactiveSimulationConfig
): {
  nextState: SimState;
  nextNodeId: string | undefined;
  impactScore: Partial<Record<AttributeKey, number>>;
  evidenceNote?: string;
} {
  const before = { ...state.vars };
  const rawNextVars = { ...state.vars };

  if (option.effects) {
    for (const [k, delta] of Object.entries(option.effects)) {
      rawNextVars[k] = (rawNextVars[k] ?? 0) + delta;
    }
  }

  const nextVars = clampVars(rawNextVars, config.meters);
  const nextFlags = { ...state.flags, ...(option.setFlags || {}) };
  const nextClues =
    option.discoverClue && !state.discoveredClues.includes(option.discoverClue)
      ? [...state.discoveredClues, option.discoverClue]
      : state.discoveredClues;

  const npc = option.npcReaction
    ? config.npcs.find((n) => n.id === option.npcReaction?.npcId)
    : undefined;

  const entry: SimLogEntry = {
    nodeId: node.id,
    title: node.title,
    choiceLabel: option.label,
    stateSummary: summarizeVarsDiff(before, nextVars, config.meters),
    npcSpeaker: npc ? `${npc.name} (${npc.role})` : undefined,
    npcReaction: option.npcReaction?.text,
  };

  return {
    nextState: {
      vars: nextVars,
      flags: nextFlags,
      discoveredClues: nextClues,
      log: [...state.log, entry],
    },
    nextNodeId: option.nextNodeId || node.nextNodeId,
    impactScore: option.impactScore,
    evidenceNote: option.evidenceNote || `Chose "${option.label}" during ${node.title}`,
  };
}

export function applyAllocationStep(
  state: SimState,
  node: SimNode,
  allocation: Record<string, number>,
  config: ReactiveSimulationConfig
): {
  nextState: SimState;
  nextNodeId: string | undefined;
  impactScore: Partial<Record<AttributeKey, number>>;
  evidenceNote: string;
} {
  const before = { ...state.vars };
  const rawNextVars = { ...state.vars };
  const buckets: SimAllocationBucket[] = node.buckets || [];

  let totalAllocated = 0;
  for (const b of buckets) {
    const amount = allocation[b.id] ?? b.min;
    totalAllocated += amount;
    if (b.effectsPerStep && b.step > 0) {
      const stepsCount = amount / b.step;
      for (const [k, perStep] of Object.entries(b.effectsPerStep)) {
        rawNextVars[k] = (rawNextVars[k] ?? 0) + Math.round(stepsCount * perStep);
      }
    }
  }

  if (node.budgetVar) {
    rawNextVars[node.budgetVar] = (rawNextVars[node.budgetVar] ?? 0) - totalAllocated;
  }

  const nextVars = clampVars(rawNextVars, config.meters);
  const topBucket = [...buckets].sort(
    (a, b) => (allocation[b.id] ?? 0) - (allocation[a.id] ?? 0)
  )[0];

  const npc = node.allocationDefaultNpcReaction
    ? config.npcs.find((n) => n.id === node.allocationDefaultNpcReaction?.npcId)
    : config.npcs[0];

  const allocSummary = buckets
    .map((b) => `${b.label.split(' ')[0]}: ${allocation[b.id] ?? 0}`)
    .join(', ');

  const entry: SimLogEntry = {
    nodeId: node.id,
    title: node.title,
    choiceLabel: `Allocated (${allocSummary})`,
    stateSummary: summarizeVarsDiff(before, nextVars, config.meters),
    npcSpeaker: npc ? `${npc.name} (${npc.role})` : undefined,
    npcReaction: node.allocationDefaultNpcReaction?.text,
  };

  return {
    nextState: {
      ...state,
      vars: nextVars,
      log: [...state.log, entry],
    },
    nextNodeId: node.nextNodeId,
    impactScore: {
      analytical: 9,
      ...(config.sceneType === 'startup_warroom' || config.sceneType === 'fintech_ledger'
        ? { leadership: 8 }
        : {}),
      ...(config.sceneType === 'fashion_studio' || config.sceneType === 'museum_floor'
        ? { creativity: 9 }
        : {}),
    },
    evidenceNote: topBucket
      ? `Prioritized "${topBucket.label}" during ${node.title}`
      : `Balanced limited resources in ${node.title}`,
  };
}

export function applyRankingStep(
  state: SimState,
  node: SimNode,
  order: string[],
  config: ReactiveSimulationConfig
): {
  nextState: SimState;
  nextNodeId: string | undefined;
  impactScore: Partial<Record<AttributeKey, number>>;
  evidenceNote: string;
} {
  const before = { ...state.vars };
  const rawNextVars = { ...state.vars };
  const topId = order[0];
  const matchedEffect = node.rankingEffects?.find((r) => r.topItemId === topId);

  if (matchedEffect?.effects) {
    for (const [k, delta] of Object.entries(matchedEffect.effects)) {
      rawNextVars[k] = (rawNextVars[k] ?? 0) + delta;
    }
  }

  const nextVars = clampVars(rawNextVars, config.meters);
  const topItem = node.items?.find((i) => i.id === topId);
  const npc = matchedEffect
    ? config.npcs.find((n) => n.id === matchedEffect.npcReaction.npcId)
    : config.npcs[0];

  const entry: SimLogEntry = {
    nodeId: node.id,
    title: node.title,
    choiceLabel: topItem ? `#1 Priority: ${topItem.label}` : 'Ranked priorities',
    stateSummary: summarizeVarsDiff(before, nextVars, config.meters),
    npcSpeaker: npc ? `${npc.name} (${npc.role})` : undefined,
    npcReaction: matchedEffect?.npcReaction.text,
  };

  return {
    nextState: {
      ...state,
      vars: nextVars,
      log: [...state.log, entry],
    },
    nextNodeId: node.nextNodeId,
    impactScore: { analytical: 8, leadership: 7 },
    evidenceNote:
      matchedEffect?.evidenceNote || `Sequenced team priorities in ${node.title}`,
  };
}

export function applyPuzzleStep(
  state: SimState,
  node: SimNode,
  option: SimPuzzleOption,
  config: ReactiveSimulationConfig
): {
  nextState: SimState;
  nextNodeId: string | undefined;
  impactScore: Partial<Record<AttributeKey, number>>;
  evidenceNote: string;
} {
  const before = { ...state.vars };
  const rawNextVars = { ...state.vars };

  if (option.effects) {
    for (const [k, delta] of Object.entries(option.effects)) {
      rawNextVars[k] = (rawNextVars[k] ?? 0) + delta;
    }
  }

  const nextVars = clampVars(rawNextVars, config.meters);
  const nextFlags = { ...state.flags, ...(option.setFlags || {}) };
  const nextClues =
    option.discoverClue && !state.discoveredClues.includes(option.discoverClue)
      ? [...state.discoveredClues, option.discoverClue]
      : state.discoveredClues;

  const npc = option.npcReaction
    ? config.npcs.find((n) => n.id === option.npcReaction?.npcId)
    : undefined;

  const entry: SimLogEntry = {
    nodeId: node.id,
    title: node.title,
    choiceLabel: option.label,
    stateSummary: summarizeVarsDiff(before, nextVars, config.meters),
    npcSpeaker: npc ? `${npc.name} (${npc.role})` : undefined,
    npcReaction: option.npcReaction?.text || option.explanation,
  };

  return {
    nextState: {
      vars: nextVars,
      flags: nextFlags,
      discoveredClues: nextClues,
      log: [...state.log, entry],
    },
    nextNodeId: node.nextNodeId,
    impactScore: option.impactScore,
    evidenceNote:
      option.evidenceNote ||
      (option.isOptimal
        ? `Identified root cause accurately in ${node.title}`
        : `Tested diagnostic hypothesis in ${node.title}`),
  };
}

export function evaluateOutcome(
  state: SimState,
  config: ReactiveSimulationConfig,
  baseXp: number,
  evidenceCollected: string[]
): SimOutcomeResult {
  let matched = config.outcomeRules[config.outcomeRules.length - 1];
  for (const rule of config.outcomeRules) {
    if (evaluateCondition(rule.condition, state)) {
      matched = rule;
      break;
    }
  }

  return {
    tier: matched.tier,
    headline: matched.headline,
    accomplished: matched.accomplished,
    differently: matched.differently,
    evidenceCollected,
    xpEarned: Math.round(baseXp * matched.xpMultiplier),
    initialVars: { ...config.initialVars },
    finalVars: { ...state.vars },
    keyDecisions: state.log,
  };
}
