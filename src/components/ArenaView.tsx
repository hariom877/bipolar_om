import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ActiveLaneItem, OmOsState, ParkedLaneItem } from '../types/omOs';
import {
  inferTopic,
  isConditionalFlagged,
  isNoWrittenShareFlagged,
} from '../types/omOs';
import { LedDot, ModuleHeader, PanelScrews, TopicDot } from './TopicPrimitives';

interface ArenaViewProps {
  state: OmOsState;
  privacyMode: boolean;
  onUpdateLaneItem: (laneKey: 'lane1_cashflow' | 'lane2_build', itemId: string, patch: Partial<ActiveLaneItem>) => void;
  onParkLaneItem: (laneKey: 'lane1_cashflow' | 'lane2_build', itemId: string) => void;
  onRequestAddToLane: (laneKey: 'lane1_cashflow' | 'lane2_build') => void;
  onRequestPromoteToLane1: (item: ActiveLaneItem) => void;
  onPromoteFromParked: (item: ParkedLaneItem, targetLane: 'lane1_cashflow' | 'lane2_build') => void;
  onDeleteParked: (id: string) => void;
  onOpenQuickPark: () => void;
}

export function ArenaView({
  state,
  privacyMode,
  onUpdateLaneItem,
  onParkLaneItem,
  onRequestAddToLane,
  onRequestPromoteToLane1,
  onPromoteFromParked,
  onDeleteParked,
  onOpenQuickPark,
}: ArenaViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'no_share' | 'personal_ip' | 'other'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ writtenShare: '', keyMetric: '', nextAction: '' });

  const lane1 = state.lanes.lane1_cashflow;
  const lane2 = state.lanes.lane2_build;
  const parked = state.lanes.lane3_parked;
  const blurPrivate = privacyMode ? 'privacy-blur' : 'privacy-clear';

  const noShareCount = parked.filter((p) => isNoWrittenShareFlagged(p.reason)).length;
  const personalIpCount = parked.filter(
    (p) => p.reason.includes('100% Om') || p.reason.toLowerCase().includes('hobby')
  ).length;

  const filteredParked = parked.filter((item) => {
    const hasNoShare = isNoWrittenShareFlagged(item.reason);
    const isPersonal = item.reason.includes('100% Om') || item.reason.toLowerCase().includes('hobby');
    if (filter === 'no_share' && !hasNoShare) return false;
    if (filter === 'personal_ip' && !isPersonal) return false;
    if (filter === 'other' && (hasNoShare || isPersonal)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return item.name.toLowerCase().includes(q) || item.reason.toLowerCase().includes(q);
    }
    return true;
  });

  const startEdit = (item: ActiveLaneItem) => {
    setEditingId(item.id);
    setDraft({
      writtenShare: item.writtenShare ?? '',
      keyMetric: item.keyMetric,
      nextAction: item.nextAction,
    });
  };

  const saveEdit = (laneKey: 'lane1_cashflow' | 'lane2_build', itemId: string) => {
    onUpdateLaneItem(laneKey, itemId, {
      writtenShare: draft.writtenShare.trim(),
      keyMetric: draft.keyMetric.trim(),
      nextAction: draft.nextAction.trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header Strip */}
      <div className="te-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <PanelScrews inset="p-1" />
        <div className="relative z-10">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#66676B]">
            [ARENA] · HARD CAPS ENFORCED
          </span>
          <h1 className="text-[18px] font-semibold tracking-[-0.015em] text-[#1E1F21]">
            Lane Discipline Board &amp; Parked Vault
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenQuickPark}
          className="te-orange-btn relative z-10 inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>PARK IDEA</span>
        </button>
      </div>

      {/* Lane 1 & Lane 2 Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* LANE 1 — CASHFLOW ENGINES (MAX 3) */}
        <section className="te-panel p-4 lg:col-span-7">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader
              title={`LANE 1 · CASHFLOW ENGINES (${lane1.items.length}/${lane1.maxCap})`}
              subtitle="Hard cap 3 max — admit new ventures only with signed share & entity."
              right={
                <div className="flex items-center gap-2">
                  <LedDot tone={lane1.items.length >= lane1.maxCap ? 'red' : 'green'} />
                  <button
                    type="button"
                    onClick={() => onRequestAddToLane('lane1_cashflow')}
                    className="te-hw-btn inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#1E1F21]"
                  >
                    <Plus className="h-3 w-3" />
                    <span>ADD L1</span>
                  </button>
                </div>
              }
            />

            <div className="grid gap-3 sm:grid-cols-2">
              {lane1.items.map((item) => {
                const topic = inferTopic(item.name);
                const isEditing = editingId === item.id;
                const noShare = isNoWrittenShareFlagged(item.writtenShare);

                return (
                  <article key={item.id} className="te-subcard flex flex-col justify-between p-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <TopicDot topic={topic} showLabel />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingId(null) : startEdit(item))}
                            aria-label={isEditing ? 'Cancel edit' : 'Edit lane item'}
                            className="rounded-[4px] p-1 text-[#66676B] hover:bg-[#E7E6E2] hover:text-[#1E1F21]"
                          >
                            {isEditing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onParkLaneItem('lane1_cashflow', item.id)}
                            className="te-hw-btn inline-flex items-center gap-0.5 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                          >
                            <ArrowDownRight className="h-3 w-3" />
                            <span>PARK</span>
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-2.5 text-[14px] font-semibold leading-snug text-[#1E1F21]">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] text-[#66676B]">{item.status}</p>

                      {isEditing ? (
                        <div className="mt-3 space-y-2">
                          <input
                            type="text"
                            value={draft.writtenShare}
                            onChange={(e) => setDraft((d) => ({ ...d, writtenShare: e.target.value }))}
                            placeholder="Written share status"
                            className="w-full rounded-[4px] border border-[#BDBCB7] bg-white px-2 py-1 font-mono text-[10px] focus:border-[#FF4D00] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={draft.keyMetric}
                            onChange={(e) => setDraft((d) => ({ ...d, keyMetric: e.target.value }))}
                            placeholder="Key metric"
                            className="w-full rounded-[4px] border border-[#BDBCB7] bg-white px-2 py-1 font-mono text-[10px] focus:border-[#FF4D00] focus:outline-none"
                          />
                          <textarea
                            rows={2}
                            value={draft.nextAction}
                            onChange={(e) => setDraft((d) => ({ ...d, nextAction: e.target.value }))}
                            className="w-full resize-none rounded-[4px] border border-[#BDBCB7] bg-white px-2 py-1 text-[11px] focus:border-[#FF4D00] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit('lane1_cashflow', item.id)}
                            className="te-orange-btn px-3 py-1 font-mono text-[10px] font-bold uppercase text-white"
                          >
                            SAVE
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2.5 space-y-2">
                          {item.writtenShare && (
                            <div className={blurPrivate}>
                              <span
                                className={
                                  noShare
                                    ? 'inline-flex items-center gap-1 rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#B91C1C]'
                                    : 'font-mono text-[10px] font-medium text-[#55565A]'
                                }
                              >
                                {item.writtenShare}
                              </span>
                            </div>
                          )}
                          <p className={`font-mono text-[10px] text-[#66676B] ${blurPrivate}`}>
                            {item.keyMetric}
                          </p>
                          <p className="border-t border-[#DFDED9] pt-2 text-[12px] leading-snug text-[#2B2C30]">
                            {item.nextAction}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {Array.from({ length: Math.max(0, lane1.maxCap - lane1.items.length) }).map((_, i) => (
                <div
                  key={`open-l1-${i}`}
                  className="te-well flex flex-col items-center justify-center border-dashed p-5 text-center sm:col-span-2"
                >
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#45464A]">
                    SLOT {lane1.items.length + i + 1}/{lane1.maxCap} OPEN · CONDITIONAL
                  </span>
                  <p className="mt-1 text-[11px] text-[#6A6B6F]">
                    Admits a parked venture only with written share &amp; entity signed.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LANE 2 — COMPOUNDING BUILD (MAX 2) */}
        <section className="te-panel p-4 lg:col-span-5">
          <PanelScrews inset="p-1.5" />
          <div className="relative z-10">
            <ModuleHeader
              title={`LANE 2 · INFRASTRUCTURE (${lane2.items.length}/${lane2.maxCap})`}
              subtitle="Hard cap 2 max — freeze new builds until IP is written."
              right={
                <div className="flex items-center gap-2">
                  <LedDot tone={lane2.items.length >= lane2.maxCap ? 'orange' : 'green'} />
                  <button
                    type="button"
                    onClick={() => onRequestAddToLane('lane2_build')}
                    className="te-hw-btn inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#1E1F21]"
                  >
                    <Lock className="h-3 w-3 text-[#FF4D00]" />
                    <span>ADD L2</span>
                  </button>
                </div>
              }
            />

            <div className="space-y-3">
              {lane2.items.map((item) => {
                const noShare = isNoWrittenShareFlagged(item.writtenShare);
                const topic = noShare ? 'hygiene' : inferTopic(item.name);

                return (
                  <article key={item.id} className="te-subcard p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <TopicDot topic={topic} showLabel />
                        {noShare && (
                          <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#B91C1C]">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            NO WRITTEN SHARE
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onRequestPromoteToLane1(item)}
                          className="te-hw-btn px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                        >
                          TO L1
                        </button>
                        <button
                          type="button"
                          onClick={() => onParkLaneItem('lane2_build', item.id)}
                          className="te-hw-btn px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                        >
                          PARK
                        </button>
                      </div>
                    </div>
                    <h3 className="mt-2 text-[13px] font-semibold text-[#1E1F21]">{item.name}</h3>
                    <p className="mt-0.5 font-mono text-[10px] text-[#66676B]">{item.keyMetric}</p>
                    <p className="mt-2 border-t border-[#DFDED9] pt-2 text-[12px] text-[#2B2C30]">
                      {item.nextAction}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* LANE 3 — PARKED VAULT */}
      <section className="te-panel p-4">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10">
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1E1F21]">
                LANE 3 · PARKED VAULT ({parked.length})
              </h2>
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#B91C1C] tabular-nums">
                {noShareCount} NO WRITTEN SHARE
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="te-well inline-flex p-[2px]">
                {(
                  [
                    ['all', `ALL (${parked.length})`],
                    ['no_share', `NO SHARE (${noShareCount})`],
                    ['personal_ip', `OM IP (${personalIpCount})`],
                    ['other', 'OTHER'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-[4px] px-2 py-1 font-mono text-[9px] font-semibold uppercase transition-colors ${
                      filter === key
                        ? 'bg-[#FAFAF8] text-[#1E1F21] shadow-[0_1px_1px_rgba(0,0,0,0.08)]'
                        : 'text-[#66676B] hover:text-[#1E1F21]'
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search parked..."
                  className="w-44 rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] py-1 pl-8 pr-2.5 font-mono text-[11px] text-[#1E1F21] placeholder:text-[#86878B] focus:border-[#FF4D00] focus:outline-none sm:w-52"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredParked.length === 0 ? (
              <div className="te-well col-span-full py-8 text-center font-mono text-[11px] text-[#66676B]">
                No parked ventures match your filter.
              </div>
            ) : (
              filteredParked.map((item) => {
                const noShare = isNoWrittenShareFlagged(item.reason);
                const conditional = isConditionalFlagged(item.reason);
                const topic = noShare ? 'hygiene' : inferTopic(`${item.name} ${item.reason}`);

                return (
                  <article key={item.id} className="te-subcard flex flex-col justify-between p-3.5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <TopicDot topic={topic} showLabel />
                        <div className="flex flex-wrap items-center gap-1">
                          {conditional && (
                            <span className="rounded-[3px] border border-[#D9A760] bg-[#FCEBD2] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-[#8A4B08]">
                              CONDITIONAL
                            </span>
                          )}
                          {noShare && (
                            <span className="rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-[#B91C1C]">
                              NO WRITTEN SHARE
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-2.5 text-[13px] font-semibold leading-snug text-[#1E1F21]">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5F6063]">
                        {item.reason}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#DFDED9] pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPromoteFromParked(item, 'lane1_cashflow')}
                          className="te-hw-btn inline-flex items-center gap-0.5 px-2 py-1 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                        >
                          <ArrowUpRight className="h-3 w-3 text-[#2563EB]" />
                          <span>L1</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPromoteFromParked(item, 'lane2_build')}
                          className="te-hw-btn inline-flex items-center gap-0.5 px-2 py-1 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                        >
                          <ArrowUpRight className="h-3 w-3 text-[#FF4D00]" />
                          <span>L2</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteParked(item.id)}
                        aria-label="Delete parked item"
                        className="rounded p-1 text-[#7D7E82] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
