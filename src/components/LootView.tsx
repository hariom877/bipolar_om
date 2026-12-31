import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Globe,
  Lock,
  Plus,
  Search,
  Trash2,
  Unlock,
} from 'lucide-react';
import type {
  CommissionEntry,
  CommissionStatus,
  MilestoneStatus,
  OmOsState,
  StoryStatus,
  StoryVaultItem,
} from '../types/omOs';
import {
  HardwareSegmentedBar,
  LedDot,
  ModuleHeader,
  PanelScrews,
  TopicDot,
} from './TopicPrimitives';

interface LootViewProps {
  state: OmOsState;
  privacyMode: boolean;
  onUpdateMilestone: (id: string, patch: { progressPct?: number; status?: MilestoneStatus; gate?: string }) => void;
  onAddCommission: (entry: Omit<CommissionEntry, 'id'>) => void;
  onCycleCommissionStatus: (id: string) => void;
  onDeleteCommission: (id: string) => void;
  onToggleObligation: (id: string) => void;
  onAddObligation: (label: string) => void;
  onDeleteObligation: (id: string) => void;
  onSetActiveSkillBucket: (bucketName: string) => void;
  onUpdateSkillBucketFocus: (bucketName: string, activeQ1: string) => void;
  onAddSkillBacklog: (bucketName: string, skill: string) => void;
  onCycleStoryStatus: (id: string) => void;
  onUpdateStoryNotes: (id: string, notes: string) => void;
  onAddStory: (title: string, channel: string) => void;
  onDeleteStory: (id: string) => void;
  onNotify: (msg: string, tone?: 'neutral' | 'accent' | 'warning') => void;
}

function storyLabel(status: StoryStatus): string {
  if (status === 'published') return 'SHIPPED';
  if (status === 'drafting') return 'DRAFT';
  return 'SEED';
}

function formatStoryMarkdown(story: StoryVaultItem, owner: string): string {
  const lines = [
    `# ${story.title}`,
    '',
    `- **Author:** ${owner}`,
    `- **Status:** ${story.status}`,
    `- **Channels:** ${story.channel}`,
    `- **Publish:** ${story.publish ? 'true' : 'false'}`,
  ];
  if (story.notes?.trim()) {
    lines.push('', '## Outline / Notes', '', story.notes.trim());
  }
  lines.push('');
  return lines.join('\n');
}

export function LootView({
  state,
  privacyMode,
  onUpdateMilestone,
  onAddCommission,
  onCycleCommissionStatus,
  onDeleteCommission,
  onToggleObligation,
  onAddObligation,
  onDeleteObligation,
  onSetActiveSkillBucket,
  onUpdateSkillBucketFocus,
  onAddSkillBacklog,
  onCycleStoryStatus,
  onUpdateStoryNotes,
  onAddStory,
  onDeleteStory,
  onNotify,
}: LootViewProps) {
  const blurPrivate = privacyMode ? 'privacy-blur' : 'privacy-clear';
  const commissions = state.localState?.commissions ?? [];
  const rewardedIds = state.localState?.gamification.rewardedIds ?? [];
  const activeSkillBucket =
    state.localState?.activeSkillBucket ?? state.skillTree.buckets[0]?.bucket ?? 'Physical';

  const [showComForm, setShowComForm] = useState(false);
  const [comDate, setComDate] = useState(state.meta.lastUpdated);
  const [comVenture, setComVenture] = useState('Lux Skybox / Earthbox');
  const [comSource, setComSource] = useState('');
  const [comAmount, setComAmount] = useState('');
  const [comCurrency, setComCurrency] = useState<'INR' | 'USD'>('INR');
  const [comStatus, setComStatus] = useState<CommissionStatus>('expected');
  const [comVerified, setComVerified] = useState(false);
  const [comNote, setComNote] = useState('');

  const [newObligation, setNewObligation] = useState('');
  const [backlogInputs, setBacklogInputs] = useState<Record<string, string>>({});

  const [storyFilter, setStoryFilter] = useState<'all' | StoryStatus>('all');
  const [storySearch, setStorySearch] = useState('');
  const [expandedStoryId, setExpandedStoryId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addingStory, setAddingStory] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStoryChannel, setNewStoryChannel] = useState('Substack / LinkedIn');

  const obligations = state.personalUnlocks.obligationsCleanup;
  const completedObs = obligations.filter((o) => o.done).length;
  const obPct = obligations.length > 0 ? Math.round((completedObs / obligations.length) * 100) : 0;

  const inrReceived = commissions
    .filter((c) => c.currency === 'INR' && (c.status === 'received' || c.status === 'reconciled'))
    .reduce((s, c) => s + c.amount, 0);
  const inrExpected = commissions
    .filter((c) => c.currency === 'INR' && c.status === 'expected')
    .reduce((s, c) => s + c.amount, 0);

  const filteredStories = state.storyVault.filter((s) => {
    if (storyFilter !== 'all' && s.status !== storyFilter) return false;
    if (storySearch.trim()) {
      const q = storySearch.toLowerCase();
      return s.title.toLowerCase().includes(q) || s.channel.toLowerCase().includes(q);
    }
    return true;
  });

  const handleComSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(comAmount);
    if (!comSource.trim() || !Number.isFinite(num) || num <= 0) return;
    onAddCommission({
      date: comDate,
      venture: comVenture.trim() || 'General',
      source: comSource.trim(),
      amount: num,
      currency: comCurrency,
      status: comStatus,
      writtenShareConfirmed: comVerified,
      note: comNote.trim(),
    });
    setComSource('');
    setComAmount('');
    setComNote('');
    setComVerified(false);
    setShowComForm(false);
  };

  const copyStoryMd = async (story: StoryVaultItem) => {
    try {
      await navigator.clipboard.writeText(formatStoryMarkdown(story, state.meta.owner));
      setCopiedId(story.id);
      onNotify('Copied story Markdown.', 'accent');
      window.setTimeout(() => setCopiedId((p) => (p === story.id ? null : p)), 1600);
    } catch {
      onNotify('Clipboard denied.', 'warning');
    }
  };

  const cycleMilestoneStatus = (id: string, current: MilestoneStatus) => {
    const order: MilestoneStatus[] = ['locked', 'in_progress', 'unlocked'];
    const next = order[(order.indexOf(current) + 1) % order.length];
    onUpdateMilestone(id, {
      status: next,
      progressPct: next === 'unlocked' ? 100 : next === 'locked' ? 0 : undefined,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header Strip */}
      <div className="te-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <PanelScrews inset="p-1" />
        <div className="relative z-10">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#66676B]">
            [LOOT] · UNLOCKS, LEDGER, SKILLS &amp; STORY VAULT
          </span>
          <h1 className="text-[18px] font-semibold tracking-[-0.015em] text-[#1E1F21]">
            Personal Progress &amp; Authority
          </h1>
        </div>
        {privacyMode && (
          <span className="relative z-10 inline-flex items-center gap-1.5 rounded-[4px] border border-[#DC2626]/40 bg-[#FEE2E2] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#B91C1C]">
            <Lock className="h-3 w-3" />
            PRIVATE FIELDS BLURRED
          </span>
        )}
      </div>

      {/* 1. Cashflow-Gated Unlock Ladder */}
      <section className="te-panel p-4">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10">
          <ModuleHeader
            title="CASHFLOW-GATED UNLOCK LADDER"
            subtitle="PRIVATE · publish: false · M1 -> M2 -> M3"
          />

          <div className="grid gap-3 lg:grid-cols-3">
            {state.personalUnlocks.milestones.map((m) => {
              const barColor = m.status === 'unlocked' ? '#22C55E' : '#FF4D00';
              const ledTone =
                m.status === 'unlocked' ? 'green' : m.status === 'in_progress' ? 'orange' : 'off';

              return (
                <div key={m.id} className="te-subcard flex flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <LedDot tone={ledTone} />
                        <span className="font-mono text-[10px] font-semibold text-[#66676B]">
                          MILESTONE 0{m.rank}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleMilestoneStatus(m.id, m.status)}
                        className="te-hw-btn inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        {m.status === 'unlocked' ? (
                          <Unlock className="h-2.5 w-2.5 text-[#15803D]" />
                        ) : (
                          <Lock className="h-2.5 w-2.5 text-[#66676B]" />
                        )}
                        <span>{m.status.replace('_', ' ')}</span>
                      </button>
                    </div>

                    <h3 className="mt-2 text-[14px] font-semibold text-[#1E1F21]">{m.name}</h3>
                    <p className={`mt-1 text-[11px] leading-relaxed text-[#5F6063] ${blurPrivate}`}>
                      {m.gate}
                    </p>
                  </div>

                  <div className={`mt-3.5 space-y-2 ${blurPrivate}`}>
                    <div className="flex items-center justify-between font-mono text-[10px] font-semibold tabular-nums">
                      <span className="text-[#66676B]">PROGRESS</span>
                      <span className="text-[#1E1F21]">{m.progressPct}%</span>
                    </div>
                    <HardwareSegmentedBar pct={m.progressPct} segments={14} activeColor={barColor} />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={m.progressPct}
                      onChange={(e) => onUpdateMilestone(m.id, { progressPct: Number(e.target.value) })}
                      aria-label={`${m.name} progress`}
                      className="te-slider w-full cursor-pointer"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateMilestone(m.id, { progressPct: m.progressPct - 5 })}
                        className="te-hw-btn px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1E1F21]"
                      >
                        -5%
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateMilestone(m.id, { progressPct: m.progressPct + 5 })}
                        className="te-orange-btn px-2.5 py-1 font-mono text-[10px] font-bold text-white"
                      >
                        +5%
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Obligations & Commission Ledger */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Obligations (11 items, +50 XP each) */}
        <section className="te-panel p-4 lg:col-span-7">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10 space-y-3">
            <ModuleHeader
              title={`OBLIGATIONS (${completedObs}/${obligations.length})`}
              subtitle="Personal cleanup & security hygiene · +50 XP each"
              right={<TopicDot topic="hygiene" showLabel />}
            />

            <div className={blurPrivate}>
              <HardwareSegmentedBar pct={obPct} segments={11} activeColor="#DC2626" heightClass="h-2" />
            </div>

            <div className="space-y-1.5">
              {obligations.map((ob, idx) => {
                const isDueJan15 = ob.label.includes('Jan 15, 2027');
                const claimed = rewardedIds.includes(`ob:${ob.id}`);
                return (
                  <div
                    key={ob.id}
                    className={`te-subcard flex items-start justify-between gap-2 px-3 py-2 ${
                      ob.done ? 'opacity-65' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleObligation(ob.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                          ob.done
                            ? 'border-[#B91C1C] bg-[#DC2626] text-white'
                            : 'border-[#B4B3AD] bg-white'
                        }`}
                      >
                        {ob.done && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] text-[#7A7B7F] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-[12px] leading-snug ${
                          ob.done ? 'text-[#7A7B7F] line-through' : 'text-[#1E1F21]'
                        } ${blurPrivate}`}
                      >
                        {ob.label}
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {isDueJan15 && !ob.done && (
                        <span className="rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1 py-0.5 font-mono text-[8px] font-bold uppercase text-[#B91C1C]">
                          DUE JAN 15
                        </span>
                      )}
                      {claimed && (
                        <span className="font-mono text-[9px] font-semibold text-[#15803D]">+50</span>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteObligation(ob.id)}
                        aria-label="Delete obligation"
                        className="p-0.5 text-[#8A8B8E] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newObligation.trim()) return;
                onAddObligation(newObligation);
                setNewObligation('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newObligation}
                onChange={(e) => setNewObligation(e.target.value)}
                placeholder="+ add obligation or hygiene item..."
                className="min-w-0 flex-1 rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] px-2.5 py-1.5 font-mono text-[11px] focus:border-[#FF4D00] focus:outline-none"
              />
              <button
                type="submit"
                className="te-hw-btn px-3 py-1.5 font-mono text-[10px] font-semibold uppercase text-[#1E1F21]"
              >
                ADD
              </button>
            </form>
          </div>
        </section>

        {/* Commission Ledger (Private) */}
        <section className="te-panel p-4 lg:col-span-5">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10 space-y-3">
            <ModuleHeader
              title="COMMISSION LEDGER"
              subtitle="PRIVATE · written share deals only"
              right={
                <button
                  type="button"
                  onClick={() => setShowComForm((v) => !v)}
                  className="te-orange-btn inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white"
                >
                  <Plus className="h-3 w-3" />
                  <span>LOG</span>
                </button>
              }
            />

            <div className={`grid grid-cols-2 gap-2 ${blurPrivate}`}>
              <div className="te-subcard p-2.5">
                <div className="font-mono text-[9px] font-semibold text-[#66676B]">RECEIVED INR</div>
                <div className="mt-0.5 font-mono text-[16px] font-semibold text-[#15803D] tabular-nums">
                  ₹{inrReceived.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="te-subcard p-2.5">
                <div className="font-mono text-[9px] font-semibold text-[#66676B]">EXPECTED INR</div>
                <div className="mt-0.5 font-mono text-[16px] font-semibold text-[#1E1F21] tabular-nums">
                  ₹{inrExpected.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {showComForm && (
              <form onSubmit={handleComSubmit} className="te-well space-y-2 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={comDate}
                    onChange={(e) => setComDate(e.target.value)}
                    className="rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 font-mono text-[10px]"
                  />
                  <select
                    value={comStatus}
                    onChange={(e) => setComStatus(e.target.value as CommissionStatus)}
                    className="rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 font-mono text-[10px]"
                  >
                    <option value="expected">Expected</option>
                    <option value="received">Received</option>
                    <option value="reconciled">Reconciled</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={comVenture}
                  onChange={(e) => setComVenture(e.target.value)}
                  placeholder="Venture"
                  className="w-full rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 text-[11px]"
                />
                <input
                  type="text"
                  value={comSource}
                  onChange={(e) => setComSource(e.target.value)}
                  placeholder="Counterparty / Client"
                  className="w-full rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 text-[11px]"
                />
                <div className="flex gap-2">
                  <select
                    value={comCurrency}
                    onChange={(e) => setComCurrency(e.target.value as 'INR' | 'USD')}
                    className="rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 font-mono text-[11px]"
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={comAmount}
                    onChange={(e) => setComAmount(e.target.value)}
                    placeholder="Amount"
                    className="flex-1 rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 font-mono text-[11px]"
                  />
                </div>
                <input
                  type="text"
                  value={comNote}
                  onChange={(e) => setComNote(e.target.value)}
                  placeholder="Written agreement ref..."
                  className="w-full rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 text-[11px]"
                />
                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#45464A]">
                    <input
                      type="checkbox"
                      checked={comVerified}
                      onChange={(e) => setComVerified(e.target.checked)}
                      className="accent-[#15803D]"
                    />
                    Share signed
                  </label>
                  <button
                    type="submit"
                    className="te-orange-btn px-3 py-1 font-mono text-[10px] font-bold uppercase text-white"
                  >
                    SAVE
                  </button>
                </div>
              </form>
            )}

            {commissions.length === 0 ? (
              <div className="te-well px-3 py-6 text-center font-mono text-[10px] text-[#66676B]">
                No entries yet. Log deals with written commission proof only.
              </div>
            ) : (
              <div className="space-y-1.5">
                {commissions.map((c) => (
                  <div key={c.id} className="te-subcard flex items-center justify-between gap-2 px-3 py-2 text-xs">
                    <div className={`min-w-0 flex-1 ${blurPrivate}`}>
                      <div className="truncate font-semibold text-[#1E1F21]">{c.source}</div>
                      <div className="font-mono text-[9px] text-[#66676B]">
                        {c.date} · {c.venture}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleCommissionStatus(c.id)}
                        className="te-hw-btn px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase"
                      >
                        {c.status}
                      </button>
                      <span className={`font-mono text-[11px] font-semibold tabular-nums ${blurPrivate}`}>
                        {c.currency === 'INR'
                          ? `₹${c.amount.toLocaleString('en-IN')}`
                          : `$${c.amount.toLocaleString('en-US')}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteCommission(c.id)}
                        aria-label="Delete commission"
                        className="text-[#8A8B8E] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 3. 4-Bucket Skill Tree */}
      <section className="te-panel p-4">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10">
          <ModuleHeader
            title="4-BUCKET SKILL TREE"
            subtitle={state.skillTree.activeQuarterRule}
            right={
              <span className="rounded-[4px] border border-[#FF4D00]/40 bg-[#FFF1EB] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#C83A00]">
                ACTIVE: {activeSkillBucket}
              </span>
            }
          />

          <div className="grid gap-3 md:grid-cols-2">
            {state.skillTree.buckets.map((bucket) => {
              const isPrimary = bucket.bucket === activeSkillBucket;
              const inputVal = backlogInputs[bucket.bucket] ?? '';

              return (
                <div
                  key={bucket.bucket}
                  className={`te-subcard p-3.5 ${isPrimary ? 'border-[#FF4D00]' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <LedDot tone={isPrimary ? 'orange' : 'off'} />
                      <h3 className="text-[13px] font-semibold text-[#1E1F21]">{bucket.bucket}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSetActiveSkillBucket(bucket.bucket)}
                      className={
                        isPrimary
                          ? 'te-orange-btn px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white'
                          : 'te-hw-btn px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]'
                      }
                    >
                      {isPrimary ? 'LOCKED Q1' : 'SET ACTIVE'}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={bucket.activeQ1}
                    onChange={(e) => onUpdateSkillBucketFocus(bucket.bucket, e.target.value)}
                    className="mt-2.5 w-full rounded-[4px] border border-[#C8C7C2] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#1E1F21] focus:border-[#FF4D00] focus:outline-none"
                  />

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9px] text-[#5F6063]">
                    <span className="font-semibold">BACKLOG:</span>
                    {bucket.backlog.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="rounded-[3px] border border-[#D4D3CE] bg-[#ECEBE7] px-1.5 py-0.5"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!inputVal.trim()) return;
                      onAddSkillBacklog(bucket.bucket, inputVal);
                      setBacklogInputs((p) => ({ ...p, [bucket.bucket]: '' }));
                    }}
                    className="mt-2.5 flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) =>
                        setBacklogInputs((p) => ({ ...p, [bucket.bucket]: e.target.value }))
                      }
                      placeholder="+ backlog skill..."
                      className="min-w-0 flex-1 rounded-[4px] border border-[#C8C7C2] bg-white px-2 py-1 font-mono text-[10px] focus:border-[#FF4D00] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="te-hw-btn px-2 py-1 font-mono text-[10px] font-semibold"
                    >
                      +
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Story Vault (PUBLIC · publish: true — NEVER blurred!) */}
      <section className="te-panel p-4">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10">
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Globe className="h-4 w-4 text-[#CA8A04]" />
              <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1E1F21]">
                STORY VAULT ({state.storyVault.length})
              </h2>
              <span className="rounded-[3px] border border-[#D4B038] bg-[#FEF9C3] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-[#854D0E]">
                PUBLIC · +200 XP SHIPPED
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="te-well inline-flex p-[2px]">
                {(
                  [
                    ['all', 'ALL'],
                    ['seed', 'SEED'],
                    ['drafting', 'DRAFT'],
                    ['published', 'SHIPPED'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStoryFilter(key)}
                    className={`rounded-[4px] px-2 py-1 font-mono text-[9px] font-semibold uppercase ${
                      storyFilter === key
                        ? 'bg-[#FAFAF8] text-[#1E1F21] shadow-[0_1px_1px_rgba(0,0,0,0.08)]'
                        : 'text-[#66676B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78797D]" />
                <input
                  type="text"
                  value={storySearch}
                  onChange={(e) => setStorySearch(e.target.value)}
                  placeholder="Search stories..."
                  className="w-40 rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] py-1 pl-8 pr-2 font-mono text-[11px] focus:border-[#FF4D00] focus:outline-none sm:w-44"
                />
              </div>

              <button
                type="button"
                onClick={() => setAddingStory((v) => !v)}
                className="te-orange-btn inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white"
              >
                <Plus className="h-3 w-3" />
                <span>SEED</span>
              </button>
            </div>
          </div>

          {addingStory && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newStoryTitle.trim()) return;
                onAddStory(newStoryTitle, newStoryChannel);
                setNewStoryTitle('');
                setAddingStory(false);
              }}
              className="te-well mb-3 flex flex-wrap gap-2 p-3"
            >
              <input
                type="text"
                value={newStoryTitle}
                onChange={(e) => setNewStoryTitle(e.target.value)}
                placeholder="Essay headline..."
                className="min-w-0 flex-1 rounded-[4px] border border-[#BDBCB7] bg-white px-2.5 py-1.5 text-[12px] focus:border-[#FF4D00] focus:outline-none"
                autoFocus
              />
              <input
                type="text"
                value={newStoryChannel}
                onChange={(e) => setNewStoryChannel(e.target.value)}
                placeholder="Channels"
                className="w-48 rounded-[4px] border border-[#BDBCB7] bg-white px-2.5 py-1.5 font-mono text-[11px] focus:border-[#FF4D00] focus:outline-none"
              />
              <button
                type="submit"
                className="te-orange-btn px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-white"
              >
                ADD SEED
              </button>
            </form>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {filteredStories.map((story) => {
              const idx = state.storyVault.findIndex((s) => s.id === story.id) + 1;
              const expanded = expandedStoryId === story.id;
              const copied = copiedId === story.id;
              const claimed = rewardedIds.includes(`story:${story.id}`);

              return (
                <article key={story.id} className="te-subcard flex flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-semibold text-[#CA8A04] tabular-nums">
                          #{String(idx).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[10px] text-[#66676B]">{story.channel}</span>
                      </div>
                      {claimed && (
                        <span className="font-mono text-[9px] font-semibold text-[#15803D]">+200 XP</span>
                      )}
                    </div>

                    <h3 className="mt-1.5 text-[13px] font-semibold leading-snug text-[#1E1F21]">
                      {story.title}
                    </h3>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DFDED9] pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleStoryStatus(story.id)}
                        title="Click to cycle: Seed -> Draft -> Shipped (+200 XP)"
                        className={
                          story.status === 'published'
                            ? 'rounded-[4px] border border-[#15803D] bg-[#DCFCE7] px-2.5 py-1 font-mono text-[9px] font-bold uppercase text-[#15803D]'
                            : story.status === 'drafting'
                            ? 'te-orange-btn px-2.5 py-1 font-mono text-[9px] font-bold uppercase text-white'
                            : 'te-hw-btn px-2.5 py-1 font-mono text-[9px] font-semibold uppercase text-[#45464A]'
                        }
                      >
                        {storyLabel(story.status)}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyStoryMd(story)}
                        className="te-hw-btn inline-flex items-center gap-1 px-2 py-1 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        {copied ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? 'COPIED' : 'MD'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setExpandedStoryId(expanded ? null : story.id)}
                        aria-label="Toggle story notes"
                        className="rounded p-1 text-[#66676B] hover:bg-[#E7E6E2]"
                      >
                        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStory(story.id)}
                        aria-label="Delete story"
                        className="rounded p-1 text-[#8A8B8E] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <textarea
                      rows={3}
                      value={story.notes ?? ''}
                      onChange={(e) => onUpdateStoryNotes(story.id, e.target.value)}
                      placeholder="Outline, proof links, opening hook..."
                      className="mt-2.5 w-full resize-y rounded-[4px] border border-[#C8C7C2] bg-white px-2.5 py-1.5 font-mono text-[11px] focus:border-[#FF4D00] focus:outline-none"
                    />
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
