import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  HelpCircle,
  Loader2,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '@/data/opportunities';
import { WORLDS } from '@/data/worlds';
import { useGame } from '@/context/GameContext';
import { NovaOrb } from './visuals/AvatarArt';

export const QuestsScreen: React.FC = () => {
  const {
    state,
    isNovaBusy,
    generateQuests,
    completeQuest,
    reportQuestTooHard,
  } = useGame();

  const [reflections, setReflections] = useState<Record<string, string>>({});
  const [adaptingId, setAdaptingId] = useState<string | null>(null);

  const activeQuests = state.quests.filter((q) => q.status === 'active');
  const completedQuests = state.quests.filter((q) => q.status === 'completed');

  const handleReportHard = async (questId: string) => {
    setAdaptingId(questId);
    await reportQuestTooHard(questId, 'Student reported this activity felt too difficult');
    setAdaptingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            Daily & Weekly Action Plan
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Quests & Real-World Side Quests
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tailored to your {state.profile?.availableHoursPerWeek || 6} hrs/week pace. Zero
            penalties for missing days or asking NOVA to simplify!
          </p>
        </div>

        <button
          onClick={generateQuests}
          disabled={isNovaBusy}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-heading font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer shrink-0 self-start"
        >
          {isNovaBusy && !adaptingId ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {activeQuests.length > 0 ? 'Regenerate Quests' : 'Generate Today’s Quests'}
        </button>
      </div>

      {/* Empty State */}
      {state.quests.length === 0 && (
        <div className="rpg-panel rounded-3xl p-8 text-center space-y-3">
          <NovaOrb size={48} />
          <h2 className="font-heading text-lg font-bold text-white">
            Ready for Your Personalized Quest Plan?
          </h2>
          <p className="text-xs text-slate-300 max-w-lg mx-auto">
            Click &ldquo;Generate Today’s Quests&rdquo; to get a bite-sized Daily Quest and a
            practical Weekly Boss Mission calibrated to your schedule.
          </p>
          <button
            onClick={generateQuests}
            disabled={isNovaBusy}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-heading font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Generate My Quest Plan
          </button>
        </div>
      )}

      {/* Active Quests */}
      {activeQuests.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {activeQuests.map((quest) => {
            const isBoss = quest.type === 'weekly_boss';
            const reflectionVal = reflections[quest.id] || '';
            return (
              <div
                key={quest.id}
                className={`rpg-panel rounded-3xl p-6 flex flex-col justify-between space-y-4 ${
                  isBoss ? 'rpg-panel-glow-purple' : 'rpg-panel-glow-cyan'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${
                        isBoss
                          ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40'
                          : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      }`}
                    >
                      {isBoss ? <Swords className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                      {isBoss ? 'Weekly Boss Mission' : 'Today’s Quest'}
                    </span>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {quest.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                        <Zap className="w-3.5 h-3.5" />+{quest.xpReward} XP
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-lg font-bold text-white">{quest.title}</h2>
                      {quest.difficulty === 'gentle' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                          Guided / Gentle
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {quest.description}
                    </p>
                  </div>

                  {quest.adaptationNote && (
                    <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-200">
                      <strong>NOVA Adaptation:</strong> {quest.adaptationNote}
                    </div>
                  )}

                  <div className="space-y-2">
                    {quest.steps.map((step, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5"
                      >
                        <span className="w-5 h-5 rounded-md bg-cyan-500/15 text-cyan-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Reflection: {quest.reflectionPrompt}
                    </label>
                    <textarea
                      rows={2}
                      value={reflectionVal}
                      onChange={(e) =>
                        setReflections((prev) => ({ ...prev, [quest.id]: e.target.value }))
                      }
                      placeholder="Write a quick 1–2 sentence takeaway to complete..."
                      className="w-full p-3 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 outline-none text-xs text-white"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isNovaBusy}
                    onClick={() => handleReportHard(quest.id)}
                    className="px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 text-xs font-heading font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {adaptingId === quest.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5" />
                    )}
                    Too Difficult? Adapt Quest
                  </button>

                  <button
                    type="button"
                    disabled={reflectionVal.trim().length < 5}
                    onClick={() => completeQuest(quest.id, reflectionVal.trim())}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-heading font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Complete & Claim +{quest.xpReward} XP
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Completed Quests */}
      {completedQuests.length > 0 && (
        <div className="rpg-panel rounded-3xl p-5 space-y-3">
          <h3 className="font-heading text-sm font-bold text-emerald-300 uppercase tracking-wider">
            Completed Quests ({completedQuests.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {completedQuests.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-heading font-semibold text-sm text-white">{q.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{q.reflectionText}</div>
                </div>
                <span className="text-xs font-bold text-emerald-300 shrink-0">+{q.xpReward} XP</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-World Opportunity System (Side Quests) */}
      <div className="rpg-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
              Side Quests • Real-World Discovery
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Hackathons, Workshops, Scholarships & Challenges
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] inline-flex items-center gap-1.5 self-start">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            Clearly Labelled Sample Opportunities (Verify Live Portals)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SAMPLE_OPPORTUNITIES.map((opp) => {
            const world = WORLDS[opp.worldId];
            return (
              <div
                key={opp.id}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] border ${world.badgeClass}`}>
                      {opp.category}
                    </span>
                    <span className="text-[10px] text-amber-300 font-semibold">SAMPLE DATA</span>
                  </div>

                  <h3 className="font-heading font-bold text-sm text-white">{opp.title}</h3>
                  <p className="text-[11px] text-slate-300">
                    <strong className="text-slate-100">Eligibility:</strong> {opp.eligibility}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    <strong className="text-slate-200">Schedule:</strong> {opp.deadline}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {opp.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-cyan-200/90 bg-cyan-950/30 border border-cyan-500/20 rounded-xl p-2">
                    <strong>Why it fits:</strong> {opp.relevanceReason}
                  </p>
                </div>

                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pt-2 border-t border-slate-800 text-xs text-cyan-300 hover:text-cyan-200 font-heading font-semibold inline-flex items-center gap-1.5"
                >
                  Official Portal Link
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
