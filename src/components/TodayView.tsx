import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  FileText,
  PenTool,
  X,
} from 'lucide-react';
import type { AppTab, OmOsState, TopicKey } from '../types/omOs';
import { inferTopic, TOPIC_KEYS, TOPIC_MAP } from '../types/omOs';
import {
  HardwareSegmentedBar,
  LedDot,
  ModuleHeader,
  PanelScrews,
  RotaryArenaDial,
} from './TopicPrimitives';

interface TodayViewProps {
  state: OmOsState;
  privacyMode: boolean;
  onNavigate: (tab: AppTab) => void;
  onToggleDailyQuest: (questId: string) => void;
  onAddDailyQuest: (title: string, topic: TopicKey) => void;
  onDeleteDailyQuest: (questId: string) => void;
  onAddTimeLog: (text: string, topic: TopicKey) => void;
  onDeleteTimeLog: (id: string) => void;
  onAddFragment: (text: string, topic: TopicKey) => void;
  onClaimBossQuest: (loopId: string) => void;
  onReopenBossQuest: (loopId: string) => void;
  onToggleGuardrailCheck: (name: string) => void;
  onOpenBipolarDrawer: (pole?: 'adversary' | 'curiosity') => void;
}

const GUARDRAIL_SHORT_TITLES: string[] = [
  'FINISH-LINE LEAKAGE',
  'CARETAKER PARADOX',
  'CONTROL-DELEGATION',
  'GHOST ARCHITECT',
  'ELECTRIC, THEN LEAKY',
  'EMPTY OR OVERFLOWING',
];

export function TodayView({
  state,
  privacyMode,
  onNavigate,
  onToggleDailyQuest,
  onAddDailyQuest,
  onDeleteDailyQuest,
  onAddTimeLog,
  onDeleteTimeLog,
  onAddFragment,
  onClaimBossQuest,
  onReopenBossQuest,
  onToggleGuardrailCheck,
  onOpenBipolarDrawer,
}: TodayViewProps) {
  const [questDraft, setQuestDraft] = useState('');
  const [questTopic, setQuestTopic] = useState<TopicKey | 'auto'>('auto');
  const [logDraft, setLogDraft] = useState('');
  const [logMode, setLogMode] = useState<'log' | 'thought'>('log');
  const [expandedGuardrail, setExpandedGuardrail] = useState<string | null>(null);

  const dailyQuests = state.localState?.gamification.dailyQuests ?? [];
  const timeLog = state.localState?.gamification.timeLog ?? [];
  const guardrailChecks = state.localState?.guardrailCheckIns ?? {};
  const rewardedIds = state.localState?.gamification.rewardedIds ?? [];

  const lane1 = state.lanes.lane1_cashflow;
  const lane2 = state.lanes.lane2_build;
  const parked = state.lanes.lane3_parked;

  const seedCount = state.storyVault.filter((s) => s.status === 'seed').length;
  const draftCount = state.storyVault.filter((s) => s.status === 'drafting').length;
  const shippedCount = state.storyVault.filter((s) => s.status === 'published').length;

  const previewStories = [...state.storyVault]
    .sort((a, b) => {
      const rank = { drafting: 0, seed: 1, published: 2 };
      return rank[a.status] - rank[b.status];
    })
    .slice(0, 2);

  const handleQuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questDraft.trim();
    if (!trimmed) return;
    const topic = questTopic === 'auto' ? inferTopic(trimmed) : questTopic;
    onAddDailyQuest(trimmed, topic);
    setQuestDraft('');
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = logDraft.trim();
    if (!trimmed) return;
    const topic = inferTopic(trimmed);
    if (logMode === 'thought') {
      onAddFragment(trimmed, topic);
    } else {
      onAddTimeLog(trimmed, topic);
    }
    setLogDraft('');
  };

  const lane1Sub = lane1.items
    .map((i) => i.name.split('(')[0].split('/')[0].trim().toUpperCase())
    .slice(0, 2)
    .join(' · ');
  const lane2Sub = lane2.items
    .map((i) => i.name.split('v1.0')[0].split('(')[0].trim().toUpperCase())
    .slice(0, 2)
    .join(' · ');
  const parkedPreview = parked
    .slice(0, 4)
    .map((p) => p.name.split('(')[0].split(' ')[0])
    .join(', ');

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* ================= COLUMN 1: DAILY QUESTS + DAILY LOG ================= */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* DAILY QUESTS */}
        <section className="te-panel p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader title="DAILY QUESTS" />

            <div className="space-y-2">
              {dailyQuests.map((q, idx) => {
                const claimedToday = q.done;
                const meta = TOPIC_MAP[q.topic];
                return (
                  <div
                    key={q.id}
                    className="te-subcard group flex items-start gap-2.5 px-3 py-2.5 transition-colors hover:border-[#B5B4AE]"
                  >
                    <span className="mt-0.5 font-mono text-[11px] font-medium text-[#7A7B7F] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleDailyQuest(q.id)}
                      aria-label={`Toggle quest: ${q.title}`}
                      className={`mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
                        claimedToday
                          ? 'border-[#C83A00] bg-[#FF4D00] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                          : 'border-[#B4B3AD] bg-white hover:border-[#FF4D00]'
                      }`}
                    >
                      {claimedToday && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[13px] leading-snug ${
                          claimedToday ? 'text-[#7A7B7F] line-through' : 'text-[#1E1F21]'
                        }`}
                      >
                        {q.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: meta.hex }}
                          title={meta.label}
                        />
                        <span className="font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[#808185]">
                          {meta.shortLabel} · +25 XP
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteDailyQuest(q.id)}
                      className="mt-0.5 rounded-[3px] p-0.5 text-[#9B9CA0] opacity-0 transition-opacity hover:bg-[#E7E6E2] hover:text-[#DC2626] group-hover:opacity-100"
                      title="Delete quest"
                      aria-label={`Delete quest ${q.title}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}

              {/* Add Quest Row */}
              <form onSubmit={handleQuestSubmit} className="te-subcard flex items-center gap-2 px-3 py-2">
                <span className="font-mono text-[11px] font-bold text-[#FF4D00]">&gt;</span>
                <input
                  type="text"
                  value={questDraft}
                  onChange={(e) => setQuestDraft(e.target.value)}
                  placeholder="+ ADD NEW QUEST..."
                  className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-[#1E1F21] placeholder:text-[#86878B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const order: Array<TopicKey | 'auto'> = ['auto', ...TOPIC_KEYS];
                    const next = order[(order.indexOf(questTopic) + 1) % order.length];
                    setQuestTopic(next);
                  }}
                  className="rounded-[3px] border border-[#C8C7C2] bg-[#ECEBE7] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#55565A] hover:border-[#9E9D98]"
                  title="Cycle quest topic"
                >
                  {questTopic === 'auto' ? 'AUTO' : TOPIC_MAP[questTopic].shortLabel}
                </button>
                <button
                  type="submit"
                  className="font-mono text-[10px] font-semibold text-[#66676B] hover:text-[#FF4D00]"
                >
                  [ENTER]
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* DAILY LOG (Light Recessed Hardware Panel — NOT dark brutalist) */}
        <section className="te-panel flex-1 p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10 flex h-full flex-col">
            <ModuleHeader
              title="DAILY LOG"
              right={
                <div className="flex items-center gap-1 rounded-[4px] border border-[#C5C4BF] bg-[#E2E1DC] p-[2px]">
                  <button
                    type="button"
                    onClick={() => setLogMode('log')}
                    className={`rounded-[3px] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase transition-colors ${
                      logMode === 'log'
                        ? 'bg-[#FAFAF8] text-[#1E1F21] shadow-[0_1px_1px_rgba(0,0,0,0.08)]'
                        : 'text-[#66676B] hover:text-[#1E1F21]'
                    }`}
                  >
                    LOG
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogMode('thought')}
                    className={`rounded-[3px] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase transition-colors ${
                      logMode === 'thought'
                        ? 'bg-[#FF4D00] text-white'
                        : 'text-[#66676B] hover:text-[#1E1F21]'
                    }`}
                  >
                    THOUGHT ({state.fragments.length})
                  </button>
                </div>
              }
            />

            <div className="te-well flex flex-1 flex-col overflow-hidden p-2.5">
              {/* Input Row */}
              <form
                onSubmit={handleLogSubmit}
                className="mb-2.5 flex items-center gap-2 border-b border-[#C6C5C0] pb-2"
              >
                <span className="font-mono text-[12px] font-bold text-[#FF4D00]">&gt;</span>
                <input
                  type="text"
                  value={logDraft}
                  onChange={(e) => setLogDraft(e.target.value)}
                  placeholder={
                    logMode === 'thought'
                      ? 'capture raw fragment (0 XP)...'
                      : 'typing log / win / thought...'
                  }
                  className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-[#1E1F21] placeholder:text-[#7E7F83] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-[3px] border border-[#BDBCB7] bg-[#F5F4F0] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#333438] hover:border-[#FF4D00]"
                >
                  {logMode === 'thought' ? 'DROP' : 'ADD'}
                </button>
              </form>

              {/* Chronological Feed */}
              <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1">
                {logMode === 'thought' ? (
                  state.fragments.length === 0 ? (
                    <p className="py-4 text-center font-mono text-[10px] text-[#7A7B7F]">
                      No raw thoughts yet. Capture fragments here (0 XP) or pull them into bipolar_om.
                    </p>
                  ) : (
                    state.fragments.slice(0, 12).map((frag) => (
                      <div
                        key={frag.id}
                        className="flex items-start justify-between gap-2 border-b border-[#D2D1CC] pb-1.5 font-mono text-[11px] last:border-b-0"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="text-[#727377] tabular-nums">
                            {frag.createdAt.split(' ')[1] ?? frag.createdAt}
                          </span>
                          <span className="mx-1.5 text-[#AEADA8]">|</span>
                          <span className="text-[#1E1F21]">{frag.text}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenBipolarDrawer('adversary')}
                          className="shrink-0 font-mono text-[9px] font-semibold uppercase text-[#FF4D00] hover:underline"
                        >
                          TRIAGE
                        </button>
                      </div>
                    ))
                  )
                ) : timeLog.length === 0 ? (
                  <p className="py-4 text-center font-mono text-[10px] text-[#7A7B7F]">
                    Empty log. Record a 1-line proof step, call outcome, or blocker above.
                  </p>
                ) : (
                  timeLog.slice(0, 14).map((entry) => (
                    <div
                      key={entry.id}
                      className="group flex items-start justify-between gap-2 border-b border-[#D2D1CC] pb-1.5 font-mono text-[11px] last:border-b-0"
                    >
                      <div className="min-w-0 flex-1 leading-snug">
                        <span className="text-[#6F7074] tabular-nums">{entry.time}</span>
                        <span className="mx-1.5 text-[#AEADA8]">|</span>
                        <span className="text-[#1E1F21]">{entry.text}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteTimeLog(entry.id)}
                        className="shrink-0 text-[#9B9CA0] opacity-0 transition-opacity hover:text-[#DC2626] group-hover:opacity-100"
                        title="Remove entry"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ================= COLUMN 2: BOSS QUESTS + BEHAVIORAL GUARDRAILS ================= */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* BOSS QUESTS (strictly from om_os_seed_v1.json closeBeforeYouInvent) */}
        <section className="te-panel p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader
              title="BOSS QUESTS"
              subtitle="Highest Leverage / Close-Before-You-Invent"
            />

            <div className="space-y-2.5">
              {state.closeBeforeYouInvent.map((loop, idx) => {
                const isClosed = loop.status === 'closed';
                const alreadyClaimed = rewardedIds.includes(`loop:${loop.id}`);
                const blurMetric = privacyMode && !loop.publish;
                return (
                  <div
                    key={loop.id}
                    className={`te-subcard flex items-center justify-between gap-3 px-3.5 py-3 ${
                      isClosed ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <LedDot tone={isClosed ? 'green' : 'orange'} className="!h-[6px] !w-[6px]" />
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#66676B]">
                          QUEST {String(idx + 1).padStart(2, '0')} · {loop.priority}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-[13px] font-medium leading-snug text-[#1E1F21] ${
                          isClosed ? 'line-through text-[#66676B]' : ''
                        }`}
                      >
                        {loop.title}
                      </p>
                      <p
                        className={`mt-1 font-mono text-[10px] text-[#5F6063] ${
                          blurMetric ? 'privacy-blur' : 'privacy-clear'
                        }`}
                      >
                        {loop.metric}
                      </p>
                    </div>

                    {isClosed ? (
                      <button
                        type="button"
                        onClick={() => onReopenBossQuest(loop.id)}
                        className="te-hw-btn shrink-0 px-3 py-2 text-center font-mono text-[10px] font-semibold uppercase text-[#15803D]"
                      >
                        <span className="block">CLOSED</span>
                        <span className="block text-[8px] text-[#66676B]">REOPEN</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onClaimBossQuest(loop.id)}
                        className="te-orange-btn shrink-0 px-3.5 py-2.5 text-center font-mono text-[11px] font-bold leading-tight text-white"
                      >
                        <span className="block uppercase tracking-[0.06em]">
                          {alreadyClaimed ? 'CLOSE' : 'CLAIM'}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-medium opacity-95">
                          {alreadyClaimed ? 'LOOP' : '(+150 XP)'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* BEHAVIORAL GUARDRAILS (Screwed 2x3 Tile Grid) */}
        <section className="te-panel flex-1 p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader title="BEHAVIORAL GUARDRAILS" />

            <div className="grid grid-cols-2 gap-2.5">
              {state.psychoGuardrails.map((gr, idx) => {
                const isPass = Boolean(guardrailChecks[gr.name]);
                const shortLabel = GUARDRAIL_SHORT_TITLES[idx] ?? gr.name.toUpperCase();
                const isExpanded = expandedGuardrail === gr.name;
                return (
                  <button
                    key={gr.name}
                    type="button"
                    onClick={() => {
                      onToggleGuardrailCheck(gr.name);
                      setExpandedGuardrail((cur) => (cur === gr.name ? null : gr.name));
                    }}
                    className={`te-subcard relative flex min-h-[68px] flex-col justify-between p-2.5 text-left transition-colors hover:border-[#A8A7A2] ${
                      isExpanded ? 'border-[#FF4D00]' : ''
                    }`}
                    title={`${gr.name} — click to toggle daily check-in`}
                  >
                    <PanelScrews inset="p-[4px]" />
                    <div className="relative z-10 flex w-full items-start justify-between gap-2 px-1 pt-0.5">
                      <span className="font-mono text-[10px] font-semibold leading-tight tracking-[0.04em] text-[#1E1F21]">
                        {String(idx + 1).padStart(2, '0')} | {shortLabel}
                      </span>
                      <LedDot tone={isPass ? 'green' : 'orange'} className="mt-0.5" />
                    </div>
                    <span className="relative z-10 px-1 pt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-[#7A7B7F]">
                      {isPass ? 'PASS' : 'WATCH'}
                    </span>
                  </button>
                );
              })}
            </div>

            {expandedGuardrail && (
              <div className="te-well mt-2.5 p-2.5">
                {state.psychoGuardrails
                  .filter((g) => g.name === expandedGuardrail)
                  .map((g) => (
                    <div key={g.name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold text-[#1E1F21]">
                          {g.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedGuardrail(null)}
                          className="text-[#66676B] hover:text-[#1E1F21]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[11px] leading-snug text-[#45464A]">{g.rule}</p>
                      <p
                        className={`font-mono text-[9px] text-[#727377] ${
                          privacyMode ? 'privacy-blur' : 'privacy-clear'
                        }`}
                      >
                        Baseline: {g.baseline}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ================= COLUMN 3: ARENA STATUS + UNLOCK LADDER + STORY VAULT ================= */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* ARENA STATUS — LANE 1 */}
        <section className="te-panel p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader
              title={`ARENA STATUS — LANE 1: ${lane1.items.length}/${lane1.maxCap}`}
            />

            <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="shrink-0 transition-transform hover:scale-[1.02]"
                title="Open Arena lanes board"
              >
                <RotaryArenaDial activeCount={lane1.items.length} maxCap={lane1.maxCap} />
              </button>

              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-[#1E1F21]">
                      LANE 1: {lane1.items.length}/{lane1.maxCap} ACTIVE
                    </span>
                    <span
                      className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.06em] ${
                        lane1.items.length < lane1.maxCap
                          ? 'border-[#C7C6C1] bg-[#E5E4E0] text-[#45464A]'
                          : 'border-[#DC2626]/40 bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {lane1.items.length < lane1.maxCap
                        ? `${lane1.maxCap - lane1.items.length} SLOT OPEN`
                        : 'AT CAP'}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#66676B]">
                    ({lane1Sub || 'EMPTY'})
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-[#1E1F21]">
                      LANE 2: {lane2.items.length}/{lane2.maxCap} INFRA
                    </span>
                    <span className="rounded-[3px] border border-[#C7C6C1] bg-[#E5E4E0] px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-[#45464A]">
                      {lane2.items.length >= lane2.maxCap ? 'MAX CAP REACHED' : `${lane2.maxCap - lane2.items.length} OPEN`}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#66676B]">
                    ({lane2Sub || 'EMPTY'})
                  </p>
                </div>

                <div>
                  <span className="font-mono text-[11px] font-semibold text-[#1E1F21]">
                    LANE 3: {parked.length} PARKED
                  </span>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-[#66676B]">
                    ({parkedPreview})
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9A760] bg-[#FCEBD2] px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#8A4B08]">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  <span>LANE 1 HARD CAP: {lane1.maxCap} MAX</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CASHFLOW-GATED UNLOCK LADDER */}
        <section className="te-panel p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader title="CASHFLOW-GATED UNLOCK LADDER" />

            <div className="space-y-3.5">
              {state.personalUnlocks.milestones.map((m) => {
                const statusTag =
                  m.status === 'unlocked'
                    ? '[UNLOCKED]'
                    : m.status === 'in_progress'
                    ? '[IN PROGRESS]'
                    : '[LOCKED]';
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onNavigate('loot')}
                    className="block w-full text-left transition-opacity hover:opacity-85"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[#1E1F21]">
                        M{m.rank}: {m.name}
                      </span>
                      <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#66676B]">
                        {statusTag}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <HardwareSegmentedBar
                        pct={m.progressPct}
                        segments={16}
                        activeColor={m.status === 'unlocked' ? '#22C55E' : '#FF4D00'}
                        heightClass="h-[7px]"
                      />
                      <span
                        className={`w-9 shrink-0 text-right font-mono text-[11px] font-semibold text-[#1E1F21] tabular-nums ${
                          privacyMode && !state.personalUnlocks.publish ? 'privacy-blur' : 'privacy-clear'
                        }`}
                      >
                        {m.progressPct}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* STORY VAULT PREVIEW (never blurred) */}
        <section className="te-panel flex-1 p-4">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader
              title="STORY VAULT"
              subtitle={`${state.storyVault.length} ENTRIES · ${seedCount} SEED | ${draftCount} DRAFT | ${shippedCount} SHIPPED`}
            />

            <div className="space-y-2">
              {previewStories.map((story) => {
                const statusLabel =
                  story.status === 'published'
                    ? '[SHIPPED]'
                    : story.status === 'drafting'
                    ? '[DRAFT]'
                    : '[SEED]';
                const statusColor =
                  story.status === 'published'
                    ? 'text-[#15803D]'
                    : story.status === 'drafting'
                    ? 'text-[#FF4D00]'
                    : 'text-[#66676B]';
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onNavigate('loot')}
                    className="te-subcard flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-left transition-colors hover:border-[#A8A7A2]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {story.status === 'drafting' ? (
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#FF4D00]" />
                      ) : (
                        <PenTool className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" />
                      )}
                      <span className="truncate text-[12px] font-medium text-[#1E1F21]">
                        {story.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${statusColor}`}
                    >
                      {statusLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
