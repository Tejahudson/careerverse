import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Eye,
  Flame,
  GitBranch,
  Globe,
  HelpCircle,
  Lock,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import { WORLD_LIST } from '@/data/worlds';
import { getLevelProgress } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt, NovaOrb } from './visuals/AvatarArt';

const SUBJECT_CHIPS = ['Mathematics', 'Physics', 'Biology', 'Computer Science', 'Economics', 'Visual Arts', 'Writing'];
const INTEREST_CHIPS = ['Logic Puzzles', 'Building Apps', 'Design & Art', 'Storytelling', 'Experiments', 'Startups & Teams'];

export const AdventureHomeScreen: React.FC = () => {
  const { state, allMissions, navigate, launchMission, updateProfileDetails } = useGame();

  const [showRefiner, setShowRefiner] = useState(false);
  const [subjects, setSubjects] = useState<string[]>(
    state.profile?.favoriteSubjects || ['Mathematics']
  );
  const [interests, setInterests] = useState<string[]>(
    state.profile?.interests || ['Logic Puzzles']
  );
  const [hours, setHours] = useState<number>(state.profile?.availableHoursPerWeek || 6);

  if (!state.profile) return null;

  const { level, currentLevelXp, nextLevelXp, progressPercent } = getLevelProgress(state.xp);
  const completedIds = new Set(state.completedMissions.map((m) => m.missionId));
  const visitedWorlds = new Set(state.completedMissions.map((m) => m.worldId));
  const attrList = Object.values(state.attributes);
  const discoveredAttrCount = attrList.filter((a) => a.score !== null).length;

  // Stage-aware primary next action
  const firstMission =
    allMissions.find((m) => m.id === 'startup-crisis') || allMissions[0];
  const unvisitedWorld = WORLD_LIST.find((w) => !visitedWorlds.has(w.id));
  const secondWorldMission = unvisitedWorld
    ? allMissions.find((m) => m.worldId === unvisitedWorld.id && !completedIds.has(m.id))
    : undefined;

  let primaryTitle = '';
  let primaryReason = '';
  let primaryBtnLabel = '';
  let primaryHandler = () => {};

  if (state.completedMissions.length === 0) {
    primaryTitle = `Mission 1: ${firstMission.title}`;
    primaryReason =
      'Step into a live 7-day startup rescue with ₹10,000 and 3 teammates. Every decision changes your cash, customer trust, and team morale—no quiz questions.';
    primaryBtnLabel = 'Play First Mission';
    primaryHandler = () => launchMission(firstMission.id);
  } else if (visitedWorlds.size < 2 && secondWorldMission) {
    primaryTitle = `Stage 2: Enter ${unvisitedWorld!.name}`;
    primaryReason = `Compare how you handle a completely different world! Play "${secondWorldMission.title}" to unlock cross-world career insights.`;
    primaryBtnLabel = `Play ${secondWorldMission.title}`;
    primaryHandler = () => launchMission(secondWorldMission.id);
  } else if (!state.skillTree) {
    primaryTitle = 'Stage 3: Reveal Your 3 Career Pathways';
    primaryReason =
      'You have multi-world gameplay evidence! Open your Character Profile to inspect what NOVA discovered and unlock your interactive Skill Tree.';
    primaryBtnLabel = 'Reveal Pathways';
    primaryHandler = () => navigate('character_profile');
  } else if (state.novaInsight?.nextBestAction) {
    primaryTitle = state.novaInsight.nextBestAction.title;
    primaryReason = state.novaInsight.nextBestAction.reason;
    primaryBtnLabel = 'Continue Adventure';
    primaryHandler = () => {
      const act = state.novaInsight!.nextBestAction;
      if (act.screen === 'active_missions' && act.targetId) {
        launchMission(act.targetId);
      } else {
        navigate(act.screen);
      }
    };
  } else {
    primaryTitle = 'Explore Another Career Simulation';
    primaryReason =
      'Keep testing new roles across the 4 Career Worlds to gather richer evidence—or refine your Skill Tree.';
    primaryBtnLabel = 'Open World Map';
    primaryHandler = () => navigate('world_map');
  }

  const toggleChip = (list: string[], setter: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      if (list.length > 1) setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Next Action Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-semibold">
              <NovaOrb size={20} />
              <span>Your Next Step</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {primaryTitle}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">{primaryReason}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={primaryHandler}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-600 text-slate-950 font-heading font-extrabold text-sm flex items-center gap-2 shadow-xl shadow-cyan-500/25 hover:opacity-95 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {primaryBtnLabel}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('world_map')}
                className="px-4 py-3.5 rounded-2xl border border-slate-700 bg-slate-900/70 text-slate-200 hover:text-white text-xs sm:text-sm font-heading font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-300" />
                Choose Any World
              </button>
            </div>
          </div>

          {/* Player Mini HUD */}
          <div className="rpg-panel rounded-2xl p-4 sm:min-w-[250px] bg-slate-950/60 space-y-3">
            <div className="flex items-center gap-3">
              <AvatarArt avatarId={state.profile.avatarId} size={52} />
              <div>
                <div className="font-display font-bold text-white text-base">
                  {state.profile.name}
                </div>
                <div className="text-xs text-cyan-300 font-semibold">
                  Level {level} • {state.profile.educationLevel}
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

      {/* Progressive Profile Card (Only shown after 1st mission if details not yet refined) */}
      {state.completedMissions.length >= 1 && !state.profile.profileCompletedDetails && (
        <div className="rpg-panel rpg-panel-glow-purple rounded-3xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-purple-300 shrink-0" />
              <div>
                <div className="font-heading font-bold text-sm text-white">
                  Sharpen NOVA&apos;s Clues About You (Optional)
                </div>
                <p className="text-xs text-slate-300">
                  Now that you&apos;ve played a simulation, add your favourite subjects and weekly
                  time so NOVA tailors quests even better.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowRefiner((v) => !v)}
              className="px-4 py-2 rounded-xl bg-purple-600/80 hover:bg-purple-500 text-white text-xs font-heading font-bold shrink-0 cursor-pointer"
            >
              {showRefiner ? 'Hide' : 'Personalize Now'}
            </button>
          </div>

          {showRefiner && (
            <div className="pt-3 border-t border-slate-800 space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-200 block mb-1.5">
                  Favourite Subjects
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_CHIPS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleChip(subjects, setSubjects, s)}
                      className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                        subjects.includes(s)
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-700 text-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-200 block mb-1.5">
                  Curiosity Sparks
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {INTEREST_CHIPS.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleChip(interests, setInterests, i)}
                      className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                        interests.includes(i)
                          ? 'border-purple-400 bg-purple-500/20 text-purple-200'
                          : 'border-slate-700 text-slate-400'
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="text-xs text-slate-300 flex items-center gap-3">
                  <span>Weekly time: <strong>{hours} hrs/wk</strong></span>
                  <input
                    type="range"
                    min={2}
                    max={18}
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="accent-cyan-400"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateProfileDetails({
                      favoriteSubjects: subjects,
                      interests,
                      availableHoursPerWeek: hours,
                      profileCompletedDetails: true,
                    })
                  }
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-heading font-bold text-xs cursor-pointer"
                >
                  Save to Explorer Profile
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mystery Dossier Preview (Builds curiosity without fabricating suitability claims) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rpg-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              <h2 className="font-heading text-lg font-bold text-white">
                Mystery Dossier ({discoveredAttrCount}/6 Skills Observed)
              </h2>
            </div>
            <button
              onClick={() => navigate('character_profile')}
              className="text-xs text-cyan-300 hover:underline font-semibold cursor-pointer"
            >
              Open Full Profile →
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Play simulations across different worlds to uncover real evidence of how you solve
            problems—nothing is guessed from forms.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {attrList.map((attr) => {
              const revealed = attr.score !== null;
              return (
                <div
                  key={attr.key}
                  className={`p-3 rounded-2xl border ${
                    revealed
                      ? 'bg-cyan-950/25 border-cyan-400/35'
                      : 'bg-slate-900/60 border-dashed border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-heading font-semibold text-white truncate">
                      {attr.label.split(' ')[0]}
                    </span>
                    {revealed ? (
                      <span className="font-display text-xs font-bold text-cyan-300">
                        {attr.score}
                      </span>
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {revealed ? `${attr.evidenceCount} clue(s) recorded` : 'Play to uncover'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unlockable Milestones Preview */}
        <div className="lg:col-span-5 rpg-panel rounded-3xl p-5 sm:p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-white">What Unlocks Next</h2>

          <div className="space-y-2.5 text-xs">
            <button
              onClick={() => navigate('world_map')}
              className="w-full p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/50 text-left flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-cyan-300" />
                <span>
                  <strong className="text-white block">4 Career Worlds</strong>
                  <span className="text-slate-400">{visitedWorlds.size}/4 visited so far</span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              onClick={() => navigate('skill_tree')}
              className="w-full p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-400/50 text-left flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {state.skillTree ? (
                  <GitBranch className="w-4 h-4 text-emerald-300" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-500" />
                )}
                <span>
                  <strong className="text-white block">Interactive Skill Tree</strong>
                  <span className="text-slate-400">
                    {state.skillTree
                      ? `${state.skillTree.pathwayTitle}`
                      : 'Unlocks after choosing 1 of 3 pathways'}
                  </span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              onClick={() => navigate('daily_quests')}
              className="w-full p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-400/50 text-left flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-amber-300" />
                <span>
                  <strong className="text-white block">Daily & Boss Quests</strong>
                  <span className="text-slate-400">
                    {state.quests.length > 0
                      ? `${state.quests.filter((q) => q.status === 'active').length} active`
                      : 'Adaptive mini-challenges & opportunities'}
                  </span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick-Jump World Portals */}
      <div className="space-y-3">
        <h2 className="font-heading text-base font-bold text-white">Jump Directly to Any World</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {WORLD_LIST.map((w) => {
            const firstMission = allMissions.find((m) => m.worldId === w.id);
            const doneCount = state.completedMissions.filter((m) => m.worldId === w.id).length;
            return (
              <div
                key={w.id}
                className="rpg-panel rounded-2xl p-4 flex flex-col justify-between border hover:border-cyan-400/45 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono text-slate-400">
                      {doneCount} completed
                    </span>
                    <Sparkles className="w-3.5 h-3.5" style={{ color: w.accentColor }} />
                  </div>
                  <h3 className="font-heading font-bold text-sm text-white">{w.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{w.tagline}</p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => navigate('world_map', { worldId: w.id })}
                    className="flex-1 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-heading font-semibold text-slate-200 cursor-pointer"
                  >
                    Explore
                  </button>
                  {firstMission && (
                    <button
                      onClick={() => launchMission(firstMission.id)}
                      className="p-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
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
