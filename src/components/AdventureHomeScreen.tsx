import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Flame,
  GitBranch,
  Globe,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { WORLD_LIST } from '@/data/worlds';
import { getLevelProgress } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt, NovaOrb } from './visuals/AvatarArt';

export const AdventureHomeScreen: React.FC = () => {
  const { state, allMissions, navigate, launchMission } = useGame();

  if (!state.profile) return null;

  const { level, currentLevelXp, nextLevelXp, progressPercent } = getLevelProgress(state.xp);
  const completedIds = new Set(state.completedMissions.map((m) => m.missionId));
  const worldsExplored = new Set(state.completedMissions.map((m) => m.worldId)).size;

  // Determine the single clearest Next Recommended Action
  const nextUnplayedMission =
    allMissions.find((m) => !completedIds.has(m.id)) || allMissions[0];

  const recommendedAction = state.novaInsight?.nextBestAction || {
    title:
      state.completedMissions.length === 0
        ? `Launch Your First Mission: ${nextUnplayedMission.title}`
        : state.completedMissions.length === 1
        ? 'Explore a Second Career World'
        : 'Unlock Your Personalized Skill Tree',
    reason:
      state.completedMissions.length === 0
        ? 'Step into Technology City to experience real systems debugging—no prior coding required.'
        : state.completedMissions.length === 1
        ? 'Try a simulation in a contrasting world (Creative Realm or Business Empire) to compare strengths.'
        : 'You have multi-world evidence ready for NOVA to map your career pathways.',
    screen:
      state.completedMissions.length === 0
        ? ('active_missions' as const)
        : state.completedMissions.length === 1
        ? ('world_map' as const)
        : ('character_profile' as const),
    targetId: state.completedMissions.length === 0 ? nextUnplayedMission.id : undefined,
  };

  const handlePrimaryAction = () => {
    if (recommendedAction.screen === 'active_missions' && recommendedAction.targetId) {
      launchMission(recommendedAction.targetId);
    } else if (state.completedMissions.length === 0) {
      launchMission('debug-the-future');
    } else {
      navigate(recommendedAction.screen);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Next Best Action Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 sm:p-8 relative overflow-hidden"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-semibold">
              <NovaOrb size={20} />
              <span>NOVA&apos;s Next Recommended Action</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {recommendedAction.title}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">{recommendedAction.reason}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={handlePrimaryAction}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 text-white font-heading font-bold text-sm flex items-center gap-2 shadow-xl shadow-cyan-500/25 hover:opacity-95 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Go Now
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('world_map')}
                className="px-5 py-3.5 rounded-2xl border border-slate-700 bg-slate-900/70 text-slate-200 hover:text-white text-sm font-heading font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-300" />
                Browse World Map
              </button>
            </div>
          </div>

          {/* Mini Player Card */}
          <div className="rpg-panel rounded-2xl p-4 sm:min-w-[260px] bg-slate-950/60 space-y-3">
            <div className="flex items-center gap-3">
              <AvatarArt avatarId={state.profile.avatarId} size={56} />
              <div>
                <div className="font-display font-bold text-white text-base">
                  {state.profile.name}
                </div>
                <div className="text-xs text-cyan-300 font-semibold">
                  Level {level} Explorer
                </div>
                <div className="text-[11px] text-slate-400">
                  {state.profile.availableHoursPerWeek} hrs/week
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>XP Progress</span>
                <span>
                  {currentLevelXp}/{nextLevelXp} XP
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Progress Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('world_map')}
          className="rpg-panel rounded-2xl p-4 text-left hover:border-cyan-400/50 transition cursor-pointer"
        >
          <Globe className="w-5 h-5 text-cyan-400 mb-2" />
          <div className="font-display text-xl font-bold text-white">{worldsExplored} / 4</div>
          <div className="text-xs text-slate-400">Career Worlds Explored</div>
        </button>

        <button
          onClick={() => navigate('active_missions')}
          className="rpg-panel rounded-2xl p-4 text-left hover:border-purple-400/50 transition cursor-pointer"
        >
          <Compass className="w-5 h-5 text-purple-400 mb-2" />
          <div className="font-display text-xl font-bold text-white">
            {state.completedMissions.length}
          </div>
          <div className="text-xs text-slate-400">Simulations Completed</div>
        </button>

        <button
          onClick={() => navigate('skill_tree')}
          className="rpg-panel rounded-2xl p-4 text-left hover:border-emerald-400/50 transition cursor-pointer"
        >
          <GitBranch className="w-5 h-5 text-emerald-400 mb-2" />
          <div className="font-display text-xl font-bold text-white">
            {state.skillTree
              ? `${state.skillTree.nodes.filter((n) => n.state === 'completed').length}/${
                  state.skillTree.nodes.length
                }`
              : 'Locked'}
          </div>
          <div className="text-xs text-slate-400">Skill Tree Nodes</div>
        </button>

        <button
          onClick={() => navigate('achievements')}
          className="rpg-panel rounded-2xl p-4 text-left hover:border-amber-400/50 transition cursor-pointer"
        >
          <Trophy className="w-5 h-5 text-amber-300 mb-2" />
          <div className="font-display text-xl font-bold text-white">
            {state.achievements.filter((a) => a.unlockedAt).length} / {state.achievements.length}
          </div>
          <div className="text-xs text-slate-400">Achievements Unlocked</div>
        </button>
      </div>

      {/* 4 Worlds Quick-Jump Portals */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-white">Quick-Jump to a World</h2>
          <button
            onClick={() => navigate('daily_quests')}
            className="text-xs text-amber-300 hover:text-amber-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" />
            View Daily Quests & Opportunities
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORLD_LIST.map((w) => {
            const firstMission = allMissions.find((m) => m.worldId === w.id);
            const doneCount = state.completedMissions.filter((m) => m.worldId === w.id).length;
            return (
              <div
                key={w.id}
                className="rpg-panel rounded-2xl p-4 flex flex-col justify-between border hover:border-cyan-400/45 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-mono text-slate-400">
                      {doneCount} completed
                    </span>
                    <Sparkles className="w-3.5 h-3.5" style={{ color: w.accentColor }} />
                  </div>
                  <h3 className="font-heading font-bold text-base text-white">{w.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">{w.tagline}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => navigate('world_map', { worldId: w.id })}
                    className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-heading font-semibold text-slate-200 cursor-pointer"
                  >
                    Enter World
                  </button>
                  {firstMission && (
                    <button
                      onClick={() => launchMission(firstMission.id)}
                      className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
                      title={`Quick-play ${firstMission.title}`}
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
