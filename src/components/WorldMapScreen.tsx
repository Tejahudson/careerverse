import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Sparkles,
  Zap,
  ChevronRight,
  Cpu,
  FlaskConical,
  Palette,
  Briefcase,
} from 'lucide-react';
import type { WorldId } from '@shared/types';
import { WORLD_LIST, WORLDS } from '@/data/worlds';
import { useGame } from '@/context/GameContext';
import { WorldIllustration } from './visuals/WorldIllustrations';

const WORLD_ICONS: Record<WorldId, React.ElementType> = {
  tech_city: Cpu,
  medical_kingdom: FlaskConical,
  creative_realm: Palette,
  business_empire: Briefcase,
};

export const WorldMapScreen: React.FC = () => {
  const {
    state,
    allMissions,
    navigate,
    launchMission,
    requestCustomFollowupMission,
    isNovaBusy,
  } = useGame();

  const selectedWorldId: WorldId = state.activeWorldId || 'tech_city';
  const selectedWorld = WORLDS[selectedWorldId];

  const completedMissionIds = new Set(state.completedMissions.map((m) => m.missionId));
  const worldMissions = allMissions.filter((m) => m.worldId === selectedWorldId);

  const handleGenerateCustom = async () => {
    const mission = await requestCustomFollowupMission();
    if (mission) {
      launchMission(mission.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
            Interactive Career Universe
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Explore the 4 Career Worlds
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            You are never locked into one world—jump between regions to test how different careers feel.
          </p>
        </div>

        {state.completedMissions.length >= 1 && (
          <button
            onClick={handleGenerateCustom}
            disabled={isNovaBusy}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600/90 to-cyan-600/90 hover:from-purple-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-heading font-semibold flex items-center gap-2 shadow-lg shadow-purple-500/20 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isNovaBusy ? 'NOVA Crafting Mission...' : 'Ask NOVA for Custom Mission'}
          </button>
        )}
      </div>

      {/* Interactive Constellation Map */}
      <div className="rpg-panel rounded-3xl p-4 sm:p-6 relative overflow-hidden">
        <div className="relative h-[320px] sm:h-[360px] rounded-2xl bg-[#05091a] border border-slate-800/80 overflow-hidden cyber-grid">
          {/* Connecting Orbital Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="map-link" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#a855f7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <line x1="24" y1="28" x2="75" y2="26" stroke="url(#map-link)" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
            <line x1="24" y1="28" x2="27" y2="73" stroke="url(#map-link)" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
            <line x1="75" y1="26" x2="74" y2="74" stroke="url(#map-link)" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
            <line x1="27" y1="73" x2="74" y2="74" stroke="url(#map-link)" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
            <line x1="24" y1="28" x2="74" y2="74" stroke="#6366f1" strokeOpacity="0.22" strokeWidth="0.35" />
            <line x1="75" y1="26" x2="27" y2="73" stroke="#22d3ee" strokeOpacity="0.22" strokeWidth="0.35" />
            <circle cx="50" cy="50" r="14" fill="none" stroke="#818cf8" strokeOpacity="0.18" strokeWidth="0.4" />
          </svg>

          {/* Center NOVA Nexus Marker */}
          <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex-col items-center pointer-events-none">
            <div className="w-10 h-10 rounded-full bg-indigo-500/15 border border-indigo-400/40 flex items-center justify-center">
              <Compass className="w-4 h-4 text-indigo-300" />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-indigo-300/70 mt-1">
              NOVA Nexus
            </span>
          </div>

          {/* 4 Interactive Region Nodes */}
          {WORLD_LIST.map((world) => {
            const Icon = WORLD_ICONS[world.id];
            const isSelected = selectedWorldId === world.id;
            const totalInWorld = allMissions.filter((m) => m.worldId === world.id).length;
            const doneInWorld = allMissions.filter(
              (m) => m.worldId === world.id && completedMissionIds.has(m.id)
            ).length;

            return (
              <motion.button
                key={world.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('world_map', { worldId: world.id })}
                style={{
                  left: `${world.mapPosition.x}%`,
                  top: `${world.mapPosition.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-[148px] sm:w-[210px] p-2.5 sm:p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#0e1736]/95 border-cyan-400 shadow-xl shadow-cyan-500/20 z-20'
                    : 'bg-[#090f24]/90 border-slate-700/80 hover:border-slate-500 z-10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${world.accentColor}22`,
                        border: `1px solid ${world.accentColor}66`,
                      }}
                    >
                      <Icon className="w-4 h-4" style={{ color: world.accentColor }} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-xs sm:text-sm text-white truncate">
                        {world.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {doneInWorld}/{totalInWorld} Missions
                      </div>
                    </div>
                  </div>
                  {doneInWorld > 0 && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected World Detail & Mission Cards */}
      <motion.div
        key={selectedWorld.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rpg-panel rounded-3xl overflow-hidden ${selectedWorld.glowClass}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3">
          {/* Left Visual & World Insight */}
          <div className="p-6 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between bg-gradient-to-b from-slate-900/50 to-transparent">
            <div>
              <div className="rounded-2xl overflow-hidden border border-slate-800 mb-4">
                <WorldIllustration worldId={selectedWorld.id} className="w-full h-36" />
              </div>
              <span className="text-[10px] font-mono tracking-widest text-slate-400">
                {selectedWorld.coordinatesLabel}
              </span>
              <h2 className="font-display text-2xl font-bold text-white mt-1">
                {selectedWorld.name}
              </h2>
              <p className="text-xs text-cyan-300 font-medium mt-0.5">{selectedWorld.subtitle}</p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                {selectedWorld.tagline}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedWorld.careers.map((c) => (
                  <span
                    key={c}
                    className={`px-2.5 py-1 rounded-full text-[11px] border ${selectedWorld.badgeClass}`}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                Exploration Insight
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedWorld.explorationInsight}
              </p>
            </div>
          </div>

          {/* Right: Playable Missions in This World */}
          <div className="lg:col-span-2 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-white">
                Available Simulations ({worldMissions.length})
              </h3>
              <span className="text-xs text-slate-400">
                Complete missions to earn XP & reveal strengths
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {worldMissions.map((mission) => {
                const isDone = completedMissionIds.has(mission.id);
                return (
                  <div
                    key={mission.id}
                    className={`rounded-2xl p-5 border flex flex-col justify-between transition ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-500/35'
                        : 'bg-slate-900/75 border-slate-800 hover:border-cyan-400/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            mission.difficulty === 'Initiate'
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                              : mission.difficulty === 'Explorer'
                              ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
                              : 'border-purple-400/30 bg-purple-500/10 text-purple-300'
                          }`}
                        >
                          {mission.difficulty}
                        </span>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                            <Zap className="w-3.5 h-3.5" />+{mission.xpReward} XP
                          </span>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Done
                            </span>
                          )}
                        </div>
                      </div>

                      {mission.isGenerated && (
                        <div className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 text-[10px] font-semibold">
                          <Sparkles className="w-3 h-3" />
                          NOVA Personalized Mission
                        </div>
                      )}

                      <h4 className="font-heading text-base font-bold text-white">
                        {mission.title}
                      </h4>
                      <p className="text-xs text-cyan-300/90 mt-0.5">
                        Role: {mission.roleSimulated}
                      </p>
                      <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                        {mission.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {mission.careerTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[10px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="w-3.5 h-3.5" />~{mission.estimatedMinutes} min
                      </span>

                      <button
                        onClick={() => launchMission(mission.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-heading font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          isDone
                            ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                            : 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white hover:opacity-95 shadow-md shadow-cyan-500/20'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {isDone ? 'Replay Mission' : 'Launch Mission'}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
