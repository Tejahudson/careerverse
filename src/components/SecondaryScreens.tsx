import React, { useState } from 'react';
import {
  Award,
  Backpack,
  BarChart3,
  CheckCircle2,
  Compass,
  Cpu,
  GitBranch,
  Globe,
  Hammer,
  Loader2,
  Lock,
  Orbit,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { clearAnalyticsEvents, getAnalyticsSummary } from '@/engine/analytics';
import { useGame } from '@/context/GameContext';
import { NovaOrb } from './visuals/AvatarArt';

const ICON_MAP: Record<string, React.ElementType> = {
  Compass,
  Globe,
  Cpu,
  Sparkles,
  Hammer,
  Orbit,
  GitBranch,
};

// =========================================================================
// ACHIEVEMENTS & INVENTORY SCREEN
// =========================================================================
export const AchievementsScreen: React.FC = () => {
  const { state } = useGame();
  const unlocked = state.achievements.filter((a) => a.unlockedAt).length;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
          Milestones & Explorer Dossier
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
          Achievements & Inventory ({unlocked}/{state.achievements.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Unlock badges through real exploration—never penalized for switching paths or taking breaks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.achievements.map((ach) => {
          const Icon = ICON_MAP[ach.icon] || Award;
          const isUnlocked = Boolean(ach.unlockedAt);
          return (
            <div
              key={ach.id}
              className={`rpg-panel rounded-2xl p-5 border flex flex-col justify-between transition ${
                isUnlocked
                  ? 'border-amber-400/50 bg-amber-950/15 shadow-lg shadow-amber-500/10'
                  : 'border-slate-800 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? 'bg-amber-500/20 border border-amber-400/50 text-amber-300'
                      : 'bg-slate-900 border border-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-display font-bold text-amber-300">
                  +{ach.xpBonus} XP
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-heading font-bold text-base text-white">{ach.title}</h2>
                  {isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ach.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inventory */}
      <div className="rpg-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Backpack className="w-5 h-5 text-cyan-300" />
          <h2 className="font-heading text-lg font-bold text-white">
            Explorer Inventory ({state.inventory.length} Items)
          </h2>
        </div>

        {state.inventory.length === 0 ? (
          <p className="text-xs text-slate-400">
            Complete missions, skill tree challenges, and quests to collect learning artifacts here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.inventory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                    {item.type}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(item.earnedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="font-heading font-bold text-sm text-white">{item.title}</div>
                <p className="text-xs text-slate-400">{item.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// NOVA COMPANION SCREEN
// =========================================================================
export const NovaCompanionScreen: React.FC = () => {
  const { state, isNovaBusy, sendNovaMessage, navigate, requestCareerRecommendations } = useGame();
  const [input, setInput] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isNovaBusy) return;
    const text = input;
    setInput('');
    await sendNovaMessage(text);
  };

  const quickPrompts = [
    'What strengths have I actually demonstrated so far?',
    'This feels a bit difficult—how should I adjust?',
    'Which Class 11–12 subjects fit what I’ve enjoyed?',
    'What should my next step be?',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 rpg-panel rpg-panel-glow-cyan rounded-3xl p-5 sm:p-6 flex flex-col h-[560px]">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <NovaOrb size={42} />
            <div>
              <h1 className="font-display text-xl font-bold text-white">NOVA Game Master</h1>
              <p className="text-xs text-slate-400">
                Context-aware AI mentor connected to your missions, skills & time budget
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            {state.aiStatus.geminiConfigured ? 'LIVE GEMINI READY' : 'DEMO AI SIMULATION'}
          </span>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
          {state.novaChat.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'player' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed ${
                  msg.sender === 'player'
                    ? 'bg-indigo-600/40 border border-indigo-400/40 text-white'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                }`}
              >
                <p>{msg.text}</p>
                {msg.suggestedAction && (
                  <button
                    onClick={() => navigate(msg.suggestedAction!.screen)}
                    className="mt-2.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-heading font-semibold cursor-pointer"
                  >
                    {msg.suggestedAction.label} →
                  </button>
                )}
              </div>
            </div>
          ))}
          {isNovaBusy && (
            <div className="flex items-center gap-2 text-xs text-cyan-300 pl-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              NOVA is analyzing your game context...
            </div>
          )}
        </div>

        {/* Quick Prompts + Input */}
        <div className="pt-3 border-t border-slate-800 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendNovaMessage(q)}
                disabled={isNovaBusy}
                className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-cyan-400 text-[11px] text-slate-300 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask NOVA about your mission evidence, streams after Class 10, or pacing..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 outline-none text-sm text-white"
            />
            <button
              type="submit"
              disabled={isNovaBusy || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-heading font-bold text-sm flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Context Inspector Sidebar */}
      <div className="lg:col-span-4 rpg-panel rounded-3xl p-5 space-y-4">
        <h2 className="font-heading text-base font-bold text-white">
          Live Memory Shared with NOVA
        </h2>
        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400">Explorer</div>
            <div className="text-white font-semibold mt-0.5">
              {state.profile?.name} • {state.profile?.educationLevel}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400">Weekly Capacity</div>
            <div className="text-white font-semibold mt-0.5">
              {state.profile?.availableHoursPerWeek} hours/week
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400">Completed Missions</div>
            <div className="text-white font-semibold mt-0.5">
              {state.completedMissions.length > 0
                ? state.completedMissions.map((m) => m.missionTitle).join(', ')
                : 'None yet'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400">Active Pathway</div>
            <div className="text-white font-semibold mt-0.5">
              {state.careerPathways.find((p) => p.id === state.selectedPathwayId)?.title ||
                'Undecided (Exploring)'}
            </div>
          </div>
        </div>

        {state.completedMissions.length > 0 && (
          <button
            onClick={requestCareerRecommendations}
            disabled={isNovaBusy}
            className="w-full py-2.5 rounded-xl bg-purple-600/80 hover:bg-purple-500 text-white text-xs font-heading font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Refresh 3 Career Pathways
          </button>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// SETTINGS SCREEN
// =========================================================================
export const SettingsScreen: React.FC = () => {
  const { state, toggleSound, startDemoAsAlex, resetGame } = useGame();
  const [analyticsSummary, setAnalyticsSummary] = useState(() => getAnalyticsSummary());

  const handleClearAnalytics = () => {
    clearAnalyticsEvents();
    setAnalyticsSummary(getAnalyticsSummary());
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">
          System & Demo Controls
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
          Settings
        </h1>
      </div>

      <div className="rpg-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="font-heading font-bold text-white text-sm">
              RPG Sound Effects
            </div>
            <div className="text-xs text-slate-400">
              Synthesized audio cues for XP, level-ups, and mission completions
            </div>
          </div>
          <button
            onClick={toggleSound}
            className={`px-4 py-2 rounded-xl border text-xs font-heading font-bold flex items-center gap-2 cursor-pointer ${
              state.soundEnabled
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {state.soundEnabled ? 'Enabled' : 'Muted'}
          </button>
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="font-heading font-bold text-white text-sm">
              AI Intelligence Mode
            </div>
            <div className="text-xs text-slate-400">
              {state.aiStatus.geminiConfigured
                ? 'Gemini API key detected server-side. Live AI responses active.'
                : 'No GEMINI_API_KEY configured. Running clearly labelled deterministic Demo Simulation mode.'}
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              state.aiStatus.geminiConfigured
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {state.aiStatus.geminiConfigured ? 'Gemini Live' : 'Demo Simulation'}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={startDemoAsAlex}
            className="px-4 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 text-xs font-heading font-bold flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Load Demo Student (Alex)
          </button>

          <button
            onClick={resetGame}
            className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 hover:bg-rose-500/25 text-xs font-heading font-bold flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Save & Return to Landing
          </button>
        </div>
      </div>

      {/* Lightweight Local Testing Analytics (Zero PII) */}
      <div className="rpg-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-300" />
            <div>
              <h2 className="font-heading font-bold text-white text-sm">
                Local Playtest Telemetry (No PII / No Raw Answers)
              </h2>
              <p className="text-[11px] text-slate-400">
                Tracks funnel milestones & elapsed seconds locally for user-testing evaluation
              </p>
            </div>
          </div>
          <button
            onClick={handleClearAnalytics}
            className="px-3 py-1.5 rounded-xl border border-slate-700 text-[11px] text-slate-300 hover:text-white cursor-pointer"
          >
            Clear Log
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Events Logged</div>
            <div className="font-display font-bold text-white text-base">
              {analyticsSummary.totalEvents}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Avg Onboarding</div>
            <div className="font-display font-bold text-cyan-300 text-base">
              {analyticsSummary.avgOnboardingSeconds !== null
                ? `${analyticsSummary.avgOnboardingSeconds}s`
                : '—'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Avg Mission Time</div>
            <div className="font-display font-bold text-emerald-300 text-base">
              {analyticsSummary.avgMissionSeconds !== null
                ? `${analyticsSummary.avgMissionSeconds}s`
                : '—'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Completed / Abandoned</div>
            <div className="font-display font-bold text-purple-300 text-base">
              {analyticsSummary.counts.mission_completed || 0} /{' '}
              {analyticsSummary.counts.mission_abandoned || 0}
            </div>
          </div>
        </div>

        {analyticsSummary.recentEvents.length > 0 && (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {analyticsSummary.recentEvents.map((ev) => (
              <div
                key={ev.id}
                className="px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-[11px]"
              >
                <span className="font-mono text-cyan-200">{ev.type}</span>
                <span className="text-slate-400">
                  {ev.elapsedMs ? `${Math.round(ev.elapsedMs / 1000)}s • ` : ''}
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
