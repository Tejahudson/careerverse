import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Check,
  Compass,
  GitBranch,
  Loader2,
  Sparkles,
  Trophy,
  X,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import type { AttributeKey } from '@shared/types';
import { WORLDS } from '@/data/worlds';
import { getLevelProgress } from '@/engine/progression';
import { useGame } from '@/context/GameContext';
import { AvatarArt, NovaOrb } from './visuals/AvatarArt';

const SHORT_AXIS_LABELS: Record<AttributeKey, string> = {
  analytical: 'Analytical',
  creativity: 'Creativity',
  communication: 'Communication',
  leadership: 'Leadership',
  technical: 'Tech Curiosity',
  research: 'Research',
};

export const CharacterProfileScreen: React.FC = () => {
  const {
    state,
    isNovaBusy,
    requestCareerRecommendations,
    updatePathwayStatus,
    navigate,
  } = useGame();

  if (!state.profile) return null;

  const { level, currentLevelXp, nextLevelXp, progressPercent } = getLevelProgress(state.xp);
  const unlockedCount = state.achievements.filter((a) => a.unlockedAt).length;
  const attrList = Object.values(state.attributes);
  const hasAnyEvidence = attrList.some((a) => a.score !== null);

  const radarData = attrList.map((attr) => ({
    subject: SHORT_AXIS_LABELS[attr.key],
    score: attr.score ?? 0,
    hasEvidence: attr.score !== null,
  }));

  return (
    <div className="space-y-6">
      {/* Top Character Hero Banner */}
      <div className="rpg-panel rpg-panel-glow-cyan rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarArt avatarId={state.profile.avatarId} size={88} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-display font-bold">
                LVL {level}
              </span>
              <span className="text-xs text-slate-400">{state.profile.educationLevel}</span>
              {state.profile.isDemo && (
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-[10px] font-semibold">
                  DEMO PROFILE
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              {state.profile.name}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Interests: {state.profile.interests.join(' • ')}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Availability: {state.profile.availableHoursPerWeek} hrs/week • Goal:{' '}
              {state.profile.careerAspirations}
            </p>
          </div>
        </div>

        {/* XP & Stat Counters */}
        <div className="grid grid-cols-3 gap-3 sm:min-w-[320px]">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-3 text-center">
            <div className="font-display text-xl font-bold text-amber-300">{state.xp}</div>
            <div className="text-[11px] text-slate-400">Total XP</div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-3 text-center">
            <div className="font-display text-xl font-bold text-cyan-300">
              {state.completedMissions.length}
            </div>
            <div className="text-[11px] text-slate-400">Missions</div>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-3 text-center">
            <div className="font-display text-xl font-bold text-purple-300">
              {unlockedCount}/{state.achievements.length}
            </div>
            <div className="text-[11px] text-slate-400">Badges</div>
          </div>
          <div className="col-span-3">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Level {level} Progress</span>
              <span>
                {currentLevelXp} / {nextLevelXp} XP
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Radar Chart + Supporting Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rpg-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Exploratory Attribute Radar
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Scores grow strictly from observed mission evidence—never guessed from forms.
            </p>
          </div>

          <div className="h-[270px] w-full mt-2">
            {hasAnyEvidence ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#cbd5e1', fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 9 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#22d3ee',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Radar
                    name="Observed Evidence"
                    dataKey="score"
                    stroke="#22d3ee"
                    fill="#22d3ee"
                    fillOpacity={0.28}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-slate-900/50 border border-dashed border-slate-700">
                <Compass className="w-8 h-8 text-cyan-400/70 mb-2" />
                <div className="text-sm font-heading font-semibold text-white">
                  Insufficient Evidence Yet
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Complete your first simulation mission to populate real evidence across these six
                  exploratory dimensions.
                </p>
                <button
                  onClick={() => navigate('world_map')}
                  className="mt-3 px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-semibold cursor-pointer"
                >
                  Enter World Map
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 6 Attributes + Evidence Breakdown */}
        <div className="lg:col-span-7 rpg-panel rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white">
              Attribute Evidence Log
            </h2>
            <span className="text-[11px] text-slate-400">
              Unobserved skills show &ldquo;Insufficient Evidence&rdquo;
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {attrList.map((attr) => (
              <div
                key={attr.key}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-heading font-semibold text-xs text-white">
                    {attr.label}
                  </span>
                  {attr.score !== null ? (
                    <span className="font-display text-xs font-bold text-cyan-300">
                      {attr.score}/100
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]">
                      Insufficient evidence
                    </span>
                  )}
                </div>

                {attr.score !== null && (
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-purple-500"
                      style={{ width: `${attr.score}%` }}
                    />
                  </div>
                )}

                {attr.evidence.length > 0 ? (
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {attr.evidence.slice(0, 2).map((ev, i) => (
                      <li key={i} className="leading-snug">
                        • {ev}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-500 italic">
                    Complete relevant missions to observe this skill in action.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What NOVA Has Learned About You */}
      <div className="rpg-panel rpg-panel-glow-purple rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <NovaOrb size={40} />
            <div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-white">
                What NOVA has learned about you
              </h2>
              <span className="text-xs text-slate-400">
                Synthesized from your decisions, reflections & enjoyment signals
              </span>
            </div>
          </div>

          {state.novaInsight && (
            <span className="px-2.5 py-1 rounded-full text-[10px] border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 self-start">
              {state.novaInsight.mode === 'live' ? 'LIVE GEMINI AI' : 'DEMO AI SIMULATION'}
            </span>
          )}
        </div>

        {state.novaInsight ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-200 leading-relaxed">
              {state.novaInsight.whatNovaLearned}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-purple-300 font-semibold mb-1.5">
                  Emerging Interests
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {state.novaInsight.emergingInterests.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold mb-1.5">
                  Demonstrated Strengths
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {state.novaInsight.demonstratedStrengths.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>{state.novaInsight.disclaimer}</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-300">
            Complete at least 1 mission so NOVA can analyze your actual choices and reflections!
          </p>
        )}
      </div>

      {/* Dynamic Career Recommendations (3 Pathways) */}
      <div className="rpg-panel rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
              Dynamic Career Pathways
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              NOVA&apos;s 3 Exploratory Career Pathways
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Grounded in mission evidence—no fabricated compatibility scores or salary claims.
              Select one to unlock its Skill Tree!
            </p>
          </div>

          <button
            onClick={requestCareerRecommendations}
            disabled={isNovaBusy || state.completedMissions.length === 0}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs sm:text-sm font-heading font-bold flex items-center gap-2 disabled:opacity-45 cursor-pointer shrink-0"
          >
            {isNovaBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {state.careerPathways.length > 0
              ? 'Refresh 3 Pathways'
              : 'Generate 3 Career Pathways'}
          </button>
        </div>

        {state.completedMissions.length === 0 && (
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 text-xs text-slate-300">
            Complete at least 1 mission first (ideally 2 across different worlds) so NOVA can cite
            real gameplay evidence when recommending pathways.
          </div>
        )}

        {state.careerPathways.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {state.careerPathways.map((pathway) => {
              const world = WORLDS[pathway.worldId];
              const isSelected = pathway.status === 'selected';
              const isRejected = pathway.status === 'rejected';
              return (
                <div
                  key={pathway.id}
                  className={`rounded-2xl p-5 border flex flex-col justify-between transition ${
                    isSelected
                      ? 'bg-emerald-950/25 border-emerald-400 shadow-lg shadow-emerald-500/15'
                      : isRejected
                      ? 'bg-slate-950/60 border-slate-800/60 opacity-55'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] border ${world.badgeClass}`}
                      >
                        {world.name}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                        {pathway.status}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-white">{pathway.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{pathway.whyItSuits}</p>

                    <div>
                      <div className="text-[11px] font-semibold text-cyan-300 mb-1">
                        Evidence from Your Missions:
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-300">
                        {pathway.evidence.map((ev, i) => (
                          <li key={i}>• {ev}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
                        <div className="text-emerald-300 font-semibold mb-0.5">Strengths</div>
                        {pathway.strengths.join(', ')}
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
                        <div className="text-amber-300 font-semibold mb-0.5">To Develop</div>
                        {pathway.growthAreas.join(', ')}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-300">
                      <strong className="text-slate-100">Education Path:</strong>{' '}
                      {pathway.educationalRequirements}
                    </div>

                    <div className="text-[11px] text-slate-400">
                      <strong className="text-slate-200">Alternatives:</strong>{' '}
                      {pathway.alternativeOptions.join(' • ')}
                    </div>

                    <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-500/25 text-[11px] text-indigo-200">
                      <strong>Try Now:</strong> {pathway.explorationActivity}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap gap-2">
                    <button
                      disabled={isNovaBusy}
                      onClick={() => updatePathwayStatus(pathway.id, 'selected')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-heading font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isSelected ? 'Selected' : 'Select & Build Tree'}
                    </button>

                    {!isSelected && (
                      <button
                        disabled={isNovaBusy}
                        onClick={() => updatePathwayStatus(pathway.id, 'exploring')}
                        className="py-2 px-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs cursor-pointer"
                      >
                        Explore
                      </button>
                    )}

                    <button
                      disabled={isNovaBusy}
                      onClick={() => updatePathwayStatus(pathway.id, 'rejected')}
                      className="py-2 px-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-rose-300 text-xs cursor-pointer"
                      title="Not interested right now"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {state.skillTree && (
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => navigate('skill_tree')}
              className="px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-heading font-bold flex items-center gap-2 cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
              Open Interactive Skill Tree
            </button>
          </div>
        )}
      </div>

      {/* Exploration History */}
      {state.completedMissions.length > 0 && (
        <div className="rpg-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-300" />
            Exploration History
          </h2>
          <div className="space-y-2.5">
            {state.completedMissions.map((rec) => {
              const world = WORLDS[rec.worldId];
              return (
                <div
                  key={rec.missionId}
                  className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] border ${world.badgeClass}`}>
                        {world.name}
                      </span>
                      <span className="font-heading font-bold text-sm text-white">
                        {rec.missionTitle}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Skills shown: {rec.analysis.demonstratedSkills.join(', ')} • Enjoyment:{' '}
                      <span className="text-cyan-300">{rec.enjoyment}</span>
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 shrink-0">
                    <Zap className="w-3.5 h-3.5" />+{rec.xpEarned} XP
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
