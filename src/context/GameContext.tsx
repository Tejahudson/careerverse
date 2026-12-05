import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  Achievement,
  AttributeKey,
  CareerPathway,
  DifficultyRating,
  EnjoymentRating,
  GameState,
  Mission,
  MissionRecord,
  NavScreen,
  PlayerProfile,
  Quest,
  SimLogEntry,
  SimOutcomeTier,
  SkillNodeState,
  WorldId,
} from '@shared/types';
import { CORE_MISSIONS } from '@/data/missions';
import {
  calculateLevelFromXp,
  createDemoAlexProfile,
  createInitialGameState,
  evaluateAchievements,
} from '@/engine/progression';
import { trackEvent } from '@/engine/analytics';
import { soundEngine } from '@/engine/sound';
import {
  adaptQuestWithNova,
  analyzeMissionWithNova,
  chatWithNova,
  checkBackendHealth,
  generateCareerRecommendations,
  generateFollowupMission,
  generatePersonalizedSkillTree,
  generateQuestPlan,
} from '@/services/novaApi';

const STORAGE_KEY = 'careerverse_save_v1';

export interface ToastNotification {
  id: string;
  title: string;
  subtitle: string;
  tone: 'xp' | 'achievement' | 'level' | 'nova';
}

interface GameContextValue {
  state: GameState;
  allMissions: Mission[];
  toasts: ToastNotification[];
  isNovaBusy: boolean;
  novaError: string | null;
  dismissToast: (id: string) => void;
  clearNovaError: () => void;
  startOnboarding: () => void;
  completeOnboarding: (profile: PlayerProfile) => void;
  updateProfileDetails: (patch: Partial<PlayerProfile>) => void;
  startDemoAsAlex: () => void;
  resetGame: () => void;
  toggleSound: () => void;
  navigate: (screen: NavScreen, opts?: { worldId?: WorldId | null; missionId?: string | null }) => void;
  launchMission: (missionId: string) => void;
  submitMissionCompletion: (params: {
    mission: Mission;
    decisions: Record<string, unknown>;
    writtenResponse: string;
    enjoyment: EnjoymentRating;
    difficultyFeedback: DifficultyRating;
    attributeGains: Partial<Record<AttributeKey, number>>;
    evidenceNotes: Partial<Record<AttributeKey, string>>;
    outcomeTier?: SimOutcomeTier;
    initialWorldState?: Record<string, number>;
    finalWorldState?: Record<string, number>;
    decisionLog?: SimLogEntry[];
    evidenceCollected?: string[];
    xpOverride?: number;
  }) => Promise<MissionRecord>;
  requestCareerRecommendations: () => Promise<void>;
  updatePathwayStatus: (
    pathwayId: string,
    status: CareerPathway['status']
  ) => Promise<void>;
  updateSkillNodeState: (nodeId: string, nextState: SkillNodeState) => void;
  generateQuests: () => Promise<void>;
  completeQuest: (questId: string, reflectionText: string) => void;
  reportQuestTooHard: (questId: string, reason?: string) => Promise<void>;
  requestCustomFollowupMission: () => Promise<Mission | null>;
  sendNovaMessage: (text: string) => Promise<void>;
  showOnboardingModal: boolean;
  setShowOnboardingModal: (show: boolean) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as GameState;
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialGameState();
  });

  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isNovaBusy, setIsNovaBusy] = useState(false);
  const [novaError, setNovaError] = useState<string | null>(null);

  const pushToast = (toast: Omit<ToastNotification, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    soundEngine.enabled = state.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    checkBackendHealth().then((health) => {
      setState((prev) => ({
        ...prev,
        aiStatus: {
          ...prev.aiStatus,
          geminiConfigured: health.geminiConfigured,
          lastMode: health.geminiConfigured ? 'live' : 'demo',
        },
      }));
    });
  }, []);

  const allMissions = [...CORE_MISSIONS, ...state.generatedMissions];

  const applyAchievementAndLevelUpdates = (
    draft: GameState,
    extraXp = 0,
    extraLabel?: string
  ): GameState => {
    const { updatedAchievements, newlyUnlocked } = evaluateAchievements(draft);
    const achBonus = newlyUnlocked.reduce((sum, a) => sum + a.xpBonus, 0);
    const totalXp = draft.xp + extraXp + achBonus;
    const nextLevel = calculateLevelFromXp(totalXp);

    if (extraXp > 0 && extraLabel) {
      pushToast({
        title: `+${extraXp} XP Earned`,
        subtitle: extraLabel,
        tone: 'xp',
      });
    }

    newlyUnlocked.forEach((ach: Achievement) => {
      soundEngine.playUnlock();
      pushToast({
        title: `Achievement Unlocked: ${ach.title}`,
        subtitle: `+${ach.xpBonus} Bonus XP`,
        tone: 'achievement',
      });
    });

    if (nextLevel > draft.level) {
      soundEngine.playLevelUp();
      pushToast({
        title: `Level Up! Level ${nextLevel}`,
        subtitle: 'Your CareerVerse explorer rank increased!',
        tone: 'level',
      });
    }

    return {
      ...draft,
      xp: totalXp,
      level: nextLevel,
      achievements: updatedAchievements,
    };
  };

  const startOnboarding = () => {
    soundEngine.playClick();
    trackEvent('onboarding_started');
    setShowOnboardingModal(true);
  };

  const completeOnboarding = (profile: PlayerProfile) => {
    soundEngine.playMissionComplete();
    trackEvent('onboarding_completed', { educationLevel: profile.educationLevel });
    setState((prev) => ({
      ...prev,
      hasOnboarded: true,
      profile,
      activeScreen: 'adventure_home',
      novaChat: [
        {
          id: `nova-onboard-${Date.now()}`,
          sender: 'nova',
          text: `Welcome to CareerVerse, ${profile.name}! You start at Level 1 with an open horizon—no career label forced. Jump into your first mission right away!`,
          timestamp: new Date().toISOString(),
          suggestedAction: {
            label: 'Play First Mission',
            screen: 'adventure_home',
          },
        },
      ],
    }));
    setShowOnboardingModal(false);
  };

  const updateProfileDetails = (patch: Partial<PlayerProfile>) => {
    soundEngine.playAdvance();
    setState((prev) => {
      if (!prev.profile) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
        },
      };
    });
    pushToast({
      title: 'Explorer Profile Updated',
      subtitle: 'NOVA will use your interests & schedule for recommendations',
      tone: 'nova',
    });
  };

  const startDemoAsAlex = () => {
    soundEngine.playMissionComplete();
    const base = createInitialGameState();
    const alex = createDemoAlexProfile();
    const fresh: GameState = {
      ...base,
      hasOnboarded: true,
      profile: alex,
      activeScreen: 'adventure_home',
      aiStatus: state.aiStatus,
      novaChat: [
        {
          id: 'nova-alex-welcome',
          sender: 'nova',
          text: `Demo Mode Loaded for Alex (Class 10 completed, enjoys Math & Visual Arts, no defined career goal yet). Let's explore two career worlds, complete missions, and watch your profile & skill tree evolve!`,
          timestamp: new Date().toISOString(),
          mode: state.aiStatus.geminiConfigured ? 'live' : 'demo',
          suggestedAction: {
            label: 'Enter World Map',
            screen: 'world_map',
          },
        },
      ],
    };
    setState(fresh);
    setShowOnboardingModal(false);
    pushToast({
      title: 'Demo Mode Active: Alex',
      subtitle: 'Class 10 Explorer • Ready for 3-minute guided journey',
      tone: 'nova',
    });
  };

  const resetGame = () => {
    soundEngine.playClick();
    localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({
      ...createInitialGameState(),
      aiStatus: prev.aiStatus,
    }));
    setShowOnboardingModal(false);
  };

  const toggleSound = () => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.enabled = next;
      if (next) soundEngine.playClick();
      return { ...prev, soundEnabled: next };
    });
  };

  const navigate = (
    screen: NavScreen,
    opts?: { worldId?: WorldId | null; missionId?: string | null }
  ) => {
    soundEngine.playClick();
    if (
      state.activeScreen === 'active_missions' &&
      screen !== 'active_missions' &&
      state.activeMissionId
    ) {
      trackEvent('mission_abandoned', { missionId: state.activeMissionId });
    }
    setState((prev) => ({
      ...prev,
      activeScreen: screen,
      activeWorldId: opts?.worldId !== undefined ? opts.worldId : prev.activeWorldId,
      activeMissionId: opts?.missionId !== undefined ? opts.missionId : prev.activeMissionId,
    }));
  };

  const launchMission = (missionId: string) => {
    soundEngine.playAdvance();
    const found = allMissions.find((m) => m.id === missionId);
    if (state.completedMissions.length === 0) {
      trackEvent('first_mission_started', { missionId });
    } else if (state.completedMissions.length === 1) {
      trackEvent('second_mission_started', { missionId });
    }
    setState((prev) => ({
      ...prev,
      activeScreen: 'active_missions',
      activeWorldId: found ? found.worldId : prev.activeWorldId,
      activeMissionId: missionId,
    }));
  };

  const TIER_RANK: Record<SimOutcomeTier, number> = {
    'Mission Setback': 1,
    'Partial Success': 2,
    'Mission Success': 3,
  };

  const submitMissionCompletion: GameContextValue['submitMissionCompletion'] = async ({
    mission,
    decisions,
    writtenResponse,
    enjoyment,
    difficultyFeedback,
    attributeGains,
    evidenceNotes,
    outcomeTier,
    initialWorldState,
    finalWorldState,
    decisionLog,
    evidenceCollected,
    xpOverride,
  }) => {
    setIsNovaBusy(true);
    setNovaError(null);

    const existingRecord = state.completedMissions.find((m) => m.missionId === mission.id);
    const isReplay = Boolean(existingRecord);

    try {
      const { analysis, insight } = await analyzeMissionWithNova({
        missionId: mission.id,
        missionTitle: mission.title,
        worldId: mission.worldId,
        decisions,
        writtenResponse,
        enjoyment,
        difficultyFeedback,
        outcomeTier,
        initialWorldState,
        finalWorldState,
        decisionLog,
        evidenceCollected,
        state,
      });

      const effortBonus = writtenResponse.trim().length >= 30 ? 30 : 15;
      const baseEarned = (xpOverride ?? mission.xpReward) + effortBonus;
      // Prevent replay farming: replaying lets students test alternative strategies without inflating XP
      const xpEarned = isReplay ? 0 : baseEarned;

      const bestOutcomeTier: SimOutcomeTier | undefined =
        outcomeTier && existingRecord?.bestOutcomeTier
          ? TIER_RANK[outcomeTier] >= TIER_RANK[existingRecord.bestOutcomeTier]
            ? outcomeTier
            : existingRecord.bestOutcomeTier
          : outcomeTier || existingRecord?.bestOutcomeTier;

      const record: MissionRecord = {
        missionId: mission.id,
        missionTitle: mission.title,
        worldId: mission.worldId,
        completedAt: new Date().toISOString(),
        decisions,
        writtenResponse,
        enjoyment,
        difficultyFeedback,
        xpEarned,
        attributeGains: isReplay ? {} : attributeGains,
        analysis,
        outcomeTier,
        bestOutcomeTier,
        replayCount: (existingRecord?.replayCount ?? 0) + (isReplay ? 1 : 0),
        initialWorldState,
        finalWorldState,
        evidenceCollected,
      };

      trackEvent('mission_completed', {
        missionId: mission.id,
        outcomeTier: outcomeTier || 'Completed',
        isReplay,
      });

      soundEngine.playMissionComplete();

      setState((prev) => {
        const nextAttrs = { ...prev.attributes };
        if (!isReplay) {
          (Object.keys(attributeGains) as AttributeKey[]).forEach((k) => {
            const gain = attributeGains[k] || 0;
            if (gain > 0) {
              const current = nextAttrs[k];
              const prevScore = current.score ?? 30;
              const updatedScore = Math.min(100, prevScore + gain);
              const note =
                evidenceNotes[k] ||
                `Demonstrated in "${mission.title}" (${mission.roleSimulated})`;
              nextAttrs[k] = {
                ...current,
                score: updatedScore,
                evidenceCount: current.evidenceCount + 1,
                evidence: [note, ...current.evidence].slice(0, 5),
              };
            }
          });
        }

        const updatedCompleted = [
          ...prev.completedMissions.filter((m) => m.missionId !== mission.id),
          record,
        ];

        const nextArtifact = {
          id: `art-${mission.id}-${Date.now()}`,
          title: `${mission.title} Dossier${isReplay ? ' (Alt Run)' : ''}`,
          type: 'Mission Artifact' as const,
          worldId: mission.worldId,
          earnedAt: record.completedAt,
          summary: `${outcomeTier ? outcomeTier + ' • ' : ''}${analysis.demonstratedSkills.join(
            ' • '
          )}`,
        };

        const draft: GameState = {
          ...prev,
          attributes: nextAttrs,
          completedMissions: updatedCompleted,
          novaInsight: insight,
          inventory: isReplay ? prev.inventory : [nextArtifact, ...prev.inventory],
          aiStatus: {
            ...prev.aiStatus,
            lastMode: analysis.mode,
          },
          novaChat: [
            ...prev.novaChat,
            {
              id: `nova-post-${Date.now()}`,
              sender: 'nova',
              text: analysis.novaComment,
              timestamp: new Date().toISOString(),
              mode: analysis.mode,
              suggestedAction: insight.nextBestAction
                ? {
                    label: insight.nextBestAction.title,
                    screen: insight.nextBestAction.screen,
                    targetId: insight.nextBestAction.targetId,
                  }
                : undefined,
            },
          ],
        };

        return applyAchievementAndLevelUpdates(
          draft,
          xpEarned,
          isReplay ? undefined : `${mission.title} completed`
        );
      });

      return record;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'NOVA analysis failed';
      setNovaError(msg);
      throw err;
    } finally {
      setIsNovaBusy(false);
    }
  };

  const requestCareerRecommendations = async () => {
    setIsNovaBusy(true);
    setNovaError(null);
    try {
      const res = await generateCareerRecommendations(state);
      trackEvent('career_pathway_revealed', { count: res.pathways.length });
      soundEngine.playUnlock();
      setState((prev) => ({
        ...prev,
        careerPathways: res.pathways,
        novaInsight: res.insight,
        aiStatus: { ...prev.aiStatus, lastMode: res.mode },
      }));
      pushToast({
        title: '3 Career Pathways Generated',
        subtitle: 'Review evidence-backed options on your Character Profile',
        tone: 'nova',
      });
    } catch (err) {
      setNovaError(err instanceof Error ? err.message : 'Failed to load recommendations');
    } finally {
      setIsNovaBusy(false);
    }
  };

  const updatePathwayStatus = async (
    pathwayId: string,
    status: CareerPathway['status']
  ) => {
    soundEngine.playClick();
    const target = state.careerPathways.find((p) => p.id === pathwayId);
    if (!target) return;

    setState((prev) => ({
      ...prev,
      careerPathways: prev.careerPathways.map((p) =>
        p.id === pathwayId
          ? { ...p, status }
          : status === 'selected' && p.status === 'selected'
          ? { ...p, status: 'exploring' }
          : p
      ),
      selectedPathwayId:
        status === 'selected'
          ? pathwayId
          : prev.selectedPathwayId === pathwayId && status === 'rejected'
          ? null
          : prev.selectedPathwayId,
    }));

    if (status === 'selected') {
      setIsNovaBusy(true);
      setNovaError(null);
      try {
        const tree = await generatePersonalizedSkillTree({
          pathwayId: target.id,
          pathwayTitle: target.title,
          state,
        });
        trackEvent('skill_tree_unlocked', { pathwayId: target.id });
        const questPlan = await generateQuestPlan({
          state,
          pathwayTitle: target.title,
        });

        setState((prev) => {
          const draft: GameState = {
            ...prev,
            selectedPathwayId: target.id,
            skillTree: tree,
            quests: [
              questPlan.dailyQuest,
              questPlan.weeklyBoss,
              ...prev.quests.filter((q) => q.status === 'completed'),
            ],
            aiStatus: { ...prev.aiStatus, lastMode: tree.mode },
          };
          return applyAchievementAndLevelUpdates(draft);
        });

        pushToast({
          title: 'Skill Tree & Quests Unlocked!',
          subtitle: `Personalized roadmap built for ${target.title}`,
          tone: 'nova',
        });
      } catch (err) {
        setNovaError(err instanceof Error ? err.message : 'Could not build skill tree');
      } finally {
        setIsNovaBusy(false);
      }
    }
  };

  const updateSkillNodeState = (nodeId: string, nextState: SkillNodeState) => {
    if (!state.skillTree) return;
    soundEngine.playAdvance();

    let xpBonus = 0;
    let nodeTitle = '';

    setState((prev) => {
      if (!prev.skillTree) return prev;
      const updatedNodes = prev.skillTree.nodes.map((node) => {
        if (node.id === nodeId) {
          if (node.state !== 'completed' && nextState === 'completed') {
            xpBonus = 65;
            nodeTitle = node.title;
          }
          return { ...node, state: nextState };
        }
        return node;
      });

      // Unlock dependent nodes whose prerequisites are all completed
      const completedSet = new Set(
        updatedNodes.filter((n) => n.state === 'completed').map((n) => n.id)
      );
      const unlockedNodes = updatedNodes.map((node) => {
        if (
          node.state === 'locked' &&
          node.prerequisites.every((reqId) => completedSet.has(reqId))
        ) {
          return { ...node, state: 'available' as SkillNodeState };
        }
        return node;
      });

      const draft: GameState = {
        ...prev,
        skillTree: {
          ...prev.skillTree,
          nodes: unlockedNodes,
        },
        inventory:
          xpBonus > 0
            ? [
                {
                  id: `skill-${nodeId}-${Date.now()}`,
                  title: `Skill Node: ${nodeTitle}`,
                  type: 'Skill Certificate',
                  earnedAt: new Date().toISOString(),
                  summary: `Completed practical challenge in ${prev.skillTree.pathwayTitle}`,
                },
                ...prev.inventory,
              ]
            : prev.inventory,
      };

      return applyAchievementAndLevelUpdates(
        draft,
        xpBonus,
        xpBonus > 0 ? `Mastered "${nodeTitle}"` : undefined
      );
    });
  };

  const generateQuests = async () => {
    setIsNovaBusy(true);
    setNovaError(null);
    try {
      const selectedPathway = state.careerPathways.find(
        (p) => p.id === state.selectedPathwayId
      );
      const plan = await generateQuestPlan({
        state,
        pathwayTitle: selectedPathway?.title,
      });
      soundEngine.playUnlock();
      setState((prev) => ({
        ...prev,
        quests: [
          plan.dailyQuest,
          plan.weeklyBoss,
          ...prev.quests.filter((q) => q.status === 'completed'),
        ],
        aiStatus: { ...prev.aiStatus, lastMode: plan.mode },
      }));
    } catch (err) {
      setNovaError(err instanceof Error ? err.message : 'Could not generate quests');
    } finally {
      setIsNovaBusy(false);
    }
  };

  const completeQuest = (questId: string, reflectionText: string) => {
    const target = state.quests.find((q) => q.id === questId);
    if (!target || target.status === 'completed') return;
    soundEngine.playMissionComplete();

    setState((prev) => {
      const updatedQuests: Quest[] = prev.quests.map((q) =>
        q.id === questId ? { ...q, status: 'completed', reflectionText } : q
      );

      const trophy = {
        id: `quest-item-${questId}`,
        title: target.title,
        type:
          target.type === 'weekly_boss'
            ? ('Boss Trophy' as const)
            : ('Quest Deliverable' as const),
        earnedAt: new Date().toISOString(),
        summary: reflectionText.slice(0, 110) || 'Completed practical learning quest',
      };

      const draft: GameState = {
        ...prev,
        quests: updatedQuests,
        inventory: [trophy, ...prev.inventory],
      };

      return applyAchievementAndLevelUpdates(
        draft,
        target.xpReward,
        `${target.title} completed`
      );
    });
  };

  const reportQuestTooHard = async (questId: string, reason?: string) => {
    const target = state.quests.find((q) => q.id === questId);
    if (!target) return;

    setIsNovaBusy(true);
    setNovaError(null);
    try {
      const adapted = await adaptQuestWithNova({
        quest: target,
        reason,
        state,
      });
      soundEngine.playAdvance();
      setState((prev) => ({
        ...prev,
        quests: prev.quests.map((q) =>
          q.id === questId
            ? {
                ...q,
                title: adapted.title,
                description: adapted.description,
                durationMinutes: adapted.durationMinutes,
                difficulty: adapted.difficulty,
                steps: adapted.steps,
                reflectionPrompt: adapted.reflectionPrompt,
                adaptationNote: adapted.adaptationNote,
              }
            : q
        ),
        aiStatus: { ...prev.aiStatus, lastMode: adapted.mode },
        novaChat: [
          ...prev.novaChat,
          {
            id: `nova-adapt-${Date.now()}`,
            sender: 'nova',
            text: adapted.novaComment,
            timestamp: new Date().toISOString(),
            mode: adapted.mode,
          },
        ],
      }));
      pushToast({
        title: 'NOVA Adapted Your Quest',
        subtitle: 'Difficulty softened with prerequisite scaffolding—zero penalty!',
        tone: 'nova',
      });
    } catch (err) {
      setNovaError(err instanceof Error ? err.message : 'Failed to adapt quest');
    } finally {
      setIsNovaBusy(false);
    }
  };

  const requestCustomFollowupMission = async (): Promise<Mission | null> => {
    setIsNovaBusy(true);
    setNovaError(null);
    try {
      const { mission, mode } = await generateFollowupMission(state);
      soundEngine.playUnlock();
      setState((prev) => ({
        ...prev,
        generatedMissions: [mission, ...prev.generatedMissions],
        aiStatus: { ...prev.aiStatus, lastMode: mode },
      }));
      pushToast({
        title: 'Custom Follow-Up Mission Created',
        subtitle: mission.title,
        tone: 'nova',
      });
      return mission;
    } catch (err) {
      setNovaError(err instanceof Error ? err.message : 'Could not create custom mission');
      return null;
    } finally {
      setIsNovaBusy(false);
    }
  };

  const sendNovaMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const playerMsgId = `player-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      novaChat: [
        ...prev.novaChat,
        {
          id: playerMsgId,
          sender: 'player',
          text: trimmed,
          timestamp: new Date().toISOString(),
        },
      ],
    }));

    setIsNovaBusy(true);
    setNovaError(null);
    try {
      const res = await chatWithNova({ message: trimmed, state });
      soundEngine.playAdvance();
      setState((prev) => ({
        ...prev,
        aiStatus: { ...prev.aiStatus, lastMode: res.mode },
        novaChat: [
          ...prev.novaChat,
          {
            id: `nova-reply-${Date.now()}`,
            sender: 'nova',
            text: res.reply,
            timestamp: new Date().toISOString(),
            mode: res.mode,
            suggestedAction: res.suggestedAction,
          },
        ],
      }));
    } catch (err) {
      setNovaError(err instanceof Error ? err.message : 'NOVA did not respond');
    } finally {
      setIsNovaBusy(false);
    }
  };

  return (
    <GameContext.Provider
      value={{
        state,
        allMissions,
        toasts,
        isNovaBusy,
        novaError,
        dismissToast,
        clearNovaError: () => setNovaError(null),
        startOnboarding,
        completeOnboarding,
        updateProfileDetails,
        startDemoAsAlex,
        resetGame,
        toggleSound,
        navigate,
        launchMission,
        submitMissionCompletion,
        requestCareerRecommendations,
        updatePathwayStatus,
        updateSkillNodeState,
        generateQuests,
        completeQuest,
        reportQuestTooHard,
        requestCustomFollowupMission,
        sendNovaMessage,
        showOnboardingModal,
        setShowOnboardingModal,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
