import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ActiveLaneItem, FirewallCheckResult, ParkedLaneItem } from '../types/omOs';
import { PanelScrews } from './TopicPrimitives';

interface HardCapModalProps {
  open: boolean;
  laneKey: 'lane1_cashflow' | 'lane2_build';
  maxCap: number;
  currentItems: ActiveLaneItem[];
  attemptedItemName?: string;
  onParkExisting: (itemId: string) => void;
  onClose: () => void;
}

export function HardCapModal({
  open,
  laneKey,
  maxCap,
  currentItems,
  attemptedItemName,
  onParkExisting,
  onClose,
}: HardCapModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isLane1 = laneKey === 'lane1_cashflow';
  const laneTitle = isLane1 ? 'LANE 1 · CASHFLOW' : 'LANE 2 · BUILD';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hardcap-title"
    >
      <div className="te-panel w-full max-w-lg overflow-hidden p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-[#C9C8C3] pb-3">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#B91C1C]">
              <Lock className="h-4 w-4" />
              <span>
                HARD CAP BLOCKED · {currentItems.length}/{maxCap}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded p-1 text-[#5F6063] hover:bg-[#E1E0DC] hover:text-[#1E1F21]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <h3 id="hardcap-title" className="text-[16px] font-semibold text-[#1E1F21]">
              Close or park an existing item before adding to {laneTitle}
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#5F6063]">
              {attemptedItemName ? (
                <>
                  Cannot move <strong className="text-[#1E1F21]">{attemptedItemName}</strong> into{' '}
                  {laneTitle} while all {maxCap} slots are occupied. Demote one engine to Lane 3 first.
                </>
              ) : (
                <>
                  {laneTitle} is strictly capped at {maxCap} active items. Demote one existing item
                  to Lane 3 before promoting anything new.
                </>
              )}
            </p>
          </div>

          <div className="space-y-1.5">
            {currentItems.map((item) => (
              <div key={item.id} className="te-subcard flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-[#1E1F21]">{item.name}</p>
                  <p className="truncate font-mono text-[10px] text-[#66676B]">{item.status}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onParkExisting(item.id)}
                  className="te-hw-btn inline-flex shrink-0 items-center gap-1 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase text-[#B91C1C]"
                >
                  <ArrowDownRight className="h-3.5 w-3.5" />
                  <span>PARK L3</span>
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="te-orange-btn px-4 py-2 font-mono text-[11px] font-bold uppercase text-white"
            >
              KEEP CURRENT FOCUS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface QuickParkModalProps {
  open: boolean;
  openLoopsCount: number;
  lane1Count: number;
  lane1Cap: number;
  lane2Count: number;
  lane2Cap: number;
  onPark: (name: string, reason: string) => void;
  onAttemptActiveLane: (lane: 'lane1_cashflow' | 'lane2_build', item: ActiveLaneItem) => void;
  onClose: () => void;
}

export function QuickParkModal({
  open,
  openLoopsCount,
  lane1Count,
  lane1Cap,
  lane2Count,
  lane2Cap,
  onPark,
  onAttemptActiveLane,
  onClose,
}: QuickParkModalProps) {
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [targetLane, setTargetLane] = useState<'lane3_parked' | 'lane1_cashflow' | 'lane2_build'>('lane3_parked');
  const [noWrittenShare, setNoWrittenShare] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTargetLane('lane3_parked');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Give the venture or idea a short name.');
      return;
    }

    const reasonText = noWrittenShare
      ? `NO WRITTEN SHARE — DO NOT OVER-INVEST. ${reason.trim() || 'Captured via 10-second park box.'}`
      : reason.trim() || 'Parked for future triage outside Lane 1 hours.';

    if (targetLane === 'lane3_parked') {
      onPark(name.trim(), reasonText);
      setName('');
      setReason('');
      setNoWrittenShare(true);
      onClose();
      return;
    }

    const activeItem: ActiveLaneItem = {
      id: `v-${Date.now()}`,
      name: name.trim(),
      status: targetLane === 'lane1_cashflow' ? 'Active Closing' : 'Active Build',
      writtenShare: noWrittenShare
        ? 'NO WRITTEN SHARE — DO NOT OVER-INVEST'
        : 'Written share confirmed',
      keyMetric: 'Newly added',
      nextAction: reason.trim() || 'Lock written share & first closing step',
    };
    onAttemptActiveLane(targetLane, activeItem);
    setName('');
    setReason('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickpark-title"
    >
      <div className="te-panel w-full max-w-lg overflow-hidden p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
        <PanelScrews inset="p-1.5" />
        <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
          <div className="flex items-start justify-between border-b border-[#C9C8C3] pb-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FF4D00]">
                10-SECOND PARK BOX · DEFAULTS TO LANE 3
              </p>
              <h3 id="quickpark-title" className="text-[16px] font-semibold text-[#1E1F21]">
                Quick Park New Idea
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded p-1 text-[#5F6063] hover:bg-[#E1E0DC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-[5px] border border-[#D9A760] bg-[#FCEBD2] px-3 py-2 font-mono text-[10px] font-semibold text-[#8A4B08]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-nums">
              {openLoopsCount} open Lane 1 closing loop{openLoopsCount === 1 ? '' : 's'} remaining.
            </span>
          </div>

          <div>
            <label htmlFor="park-name" className="block font-mono text-[10px] font-semibold text-[#55565A]">
              IDEA / VENTURE NAME
            </label>
            <input
              id="park-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Land JV brief, client offer, hardware mod"
              className="mt-1 w-full rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] px-3 py-2 text-[12px] focus:border-[#FF4D00] focus:outline-none"
              autoFocus
            />
            {error && <p className="mt-1 font-mono text-[10px] font-semibold text-[#DC2626]">{error}</p>}
          </div>

          <div>
            <label htmlFor="park-reason" className="block font-mono text-[10px] font-semibold text-[#55565A]">
              REASON / GATING CONDITION
            </label>
            <textarea
              id="park-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="What must be signed or verified before reopening?"
              className="mt-1 w-full resize-none rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] px-3 py-2 text-[12px] focus:border-[#FF4D00] focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#1E1F21]">
            <input
              type="checkbox"
              checked={noWrittenShare}
              onChange={(e) => setNoWrittenShare(e.target.checked)}
              className="h-4 w-4 accent-[#DC2626]"
            />
            <span>
              Stamp{' '}
              <span className="rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#B91C1C]">
                NO WRITTEN SHARE
              </span>
            </span>
          </label>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setTargetLane('lane3_parked')}
              className={`rounded-[5px] border p-2 text-left font-mono ${
                targetLane === 'lane3_parked'
                  ? 'border-[#1E1F21] bg-[#1E1F21] text-white'
                  : 'border-[#C5C4BF] bg-[#F5F4F0] text-[#1E1F21]'
              }`}
            >
              <div className="text-[11px] font-semibold">LANE 3</div>
              <div className="text-[9px] opacity-80">Parked (Safe)</div>
            </button>
            <button
              type="button"
              onClick={() => setTargetLane('lane1_cashflow')}
              className={`rounded-[5px] border p-2 text-left font-mono ${
                targetLane === 'lane1_cashflow'
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-[#C5C4BF] bg-[#F5F4F0] text-[#1E1F21]'
              }`}
            >
              <div className="text-[11px] font-semibold tabular-nums">
                L1 ({lane1Count}/{lane1Cap})
              </div>
              <div className="text-[9px] opacity-80">Cashflow</div>
            </button>
            <button
              type="button"
              onClick={() => setTargetLane('lane2_build')}
              className={`rounded-[5px] border p-2 text-left font-mono ${
                targetLane === 'lane2_build'
                  ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                  : 'border-[#C5C4BF] bg-[#F5F4F0] text-[#1E1F21]'
              }`}
            >
              <div className="text-[11px] font-semibold tabular-nums">
                L2 ({lane2Count}/{lane2Cap})
              </div>
              <div className="text-[9px] opacity-80">Build</div>
            </button>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="te-hw-btn px-3.5 py-2 font-mono text-[10px] font-semibold uppercase text-[#1E1F21]"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="te-orange-btn px-4 py-2 font-mono text-[10px] font-bold uppercase text-white"
            >
              {targetLane === 'lane3_parked' ? 'PARK LANE 3' : 'CONTINUE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PromoteShareModalProps {
  open: boolean;
  item: ParkedLaneItem | null;
  targetLane: 'lane1_cashflow' | 'lane2_build';
  onConfirm: (writtenShareLine: string) => void;
  onCancel: () => void;
}

export function PromoteShareModal({
  open,
  item,
  targetLane,
  onConfirm,
  onCancel,
}: PromoteShareModalProps) {
  const [shareLine, setShareLine] = useState('');

  useEffect(() => {
    if (open) setShareLine('');
  }, [open]);

  if (!open || !item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="te-panel w-full max-w-md overflow-hidden p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#C9C8C3] pb-3 font-mono text-[11px] font-bold uppercase text-[#B91C1C]">
            <AlertTriangle className="h-4 w-4" />
            <span>FIRST-CALL RULE · WRITTEN SHARE CHECK</span>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1E1F21]">{item.name}</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-[#5F6063]">{item.reason}</p>
          </div>

          <div>
            <label htmlFor="share-line-input" className="block font-mono text-[10px] font-semibold text-[#55565A]">
              WRITTEN SHARE / ENTITY LINE
            </label>
            <input
              id="share-line-input"
              type="text"
              value={shareLine}
              onChange={(e) => setShareLine(e.target.value)}
              placeholder="e.g., Signed fee line, Entity X, notice date"
              className="mt-1 w-full rounded-[5px] border border-[#BDBCB7] bg-[#FAFAF8] px-3 py-2 text-[12px] focus:border-[#FF4D00] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="te-hw-btn px-3 py-2 font-mono text-[10px] font-semibold uppercase"
            >
              KEEP PARKED
            </button>
            <button
              type="button"
              onClick={() => onConfirm(shareLine.trim() || 'NO WRITTEN SHARE — CONDITIONAL PROMOTION')}
              className="te-orange-btn px-3.5 py-2 font-mono text-[10px] font-bold uppercase text-white"
            >
              PROMOTE TO {targetLane === 'lane1_cashflow' ? 'L1' : 'L2'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ResetConfirmModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetConfirmModal({ open, onConfirm, onCancel }: ResetConfirmModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="te-panel w-full max-w-md overflow-hidden p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10 space-y-4">
          <div className="border-b border-[#C9C8C3] pb-3 font-mono text-[11px] font-bold uppercase text-[#1E1F21]">
            RESET TO SEED JSON
          </div>
          <p className="text-[12px] leading-relaxed text-[#5F6063]">
            Restores all records back to canonical <strong className="font-mono text-[#1E1F21]">om_os_seed_v1.json</strong> and
            clears locally logged XP, quests, fragments, and time logs. Export a JSON backup first if needed.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="te-hw-btn px-3 py-2 font-mono text-[10px] font-semibold uppercase"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onCancel();
              }}
              className="rounded-[6px] border border-[#991B1B] bg-[#DC2626] px-3.5 py-2 font-mono text-[10px] font-bold uppercase text-white hover:bg-[#B91C1C]"
            >
              RESET SEED
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FirewallAuditModalProps {
  result: FirewallCheckResult | null;
  onClose: () => void;
}

export function FirewallAuditModal({ result, onClose }: FirewallAuditModalProps) {
  if (!result) return null;
  const passed =
    result.validJsonShape && result.lane1Ok && result.lane2Ok && result.leakHits.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141517]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="te-panel w-full max-w-lg overflow-hidden p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
        <PanelScrews inset="p-1.5" />
        <div className="relative z-10 space-y-4 font-mono text-[11px]">
          <div
            className={`flex items-center justify-between border-b border-[#C9C8C3] pb-3 font-bold uppercase ${
              passed ? 'text-[#15803D]' : 'text-[#B91C1C]'
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>0-LEAK FIREWALL AUDIT · {passed ? 'PASS' : 'CHECK REQUIRED'}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close audit modal"
              className="rounded p-1 text-[#5F6063] hover:bg-[#E1E0DC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="te-subcard p-2.5">
              <div className="text-[9px] font-semibold text-[#66676B]">JSON SCHEMA</div>
              <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#1E1F21]">
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${
                    result.validJsonShape ? 'text-[#15803D]' : 'text-[#DC2626]'
                  }`}
                />
                {result.validJsonShape ? 'VALID' : `MISSING ${result.missingKeys.join(', ')}`}
              </div>
            </div>
            <div className="te-subcard p-2.5">
              <div className="text-[9px] font-semibold text-[#66676B]">FIREWALL LEAKS</div>
              <div className="mt-0.5 font-semibold text-[#1E1F21]">
                {result.leakHits.length === 0 ? '0 LEAKS FOUND' : `${result.leakHits.length} FLAG(S)`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[10px] tabular-nums">
            <div className="te-well px-2 py-1">Loops: {result.counts.loops}</div>
            <div className="te-well px-2 py-1">L1: {result.counts.lane1}/3</div>
            <div className="te-well px-2 py-1">L2: {result.counts.lane2}/2</div>
            <div className="te-well px-2 py-1">Parked: {result.counts.parked}</div>
            <div className="te-well px-2 py-1">Obs: {result.counts.obligations}</div>
            <div className="te-well px-2 py-1">Stories: {result.counts.stories}</div>
            <div className="te-well px-2 py-1">Frags: {result.counts.fragments}</div>
            <div className="te-well px-2 py-1">Spores: {result.counts.spores}</div>
            <div className="te-well px-2 py-1">Loom: {result.counts.loomQueue}</div>
          </div>

          {result.leakHits.length > 0 && (
            <div className="rounded-[5px] border border-[#DC2626]/50 bg-[#FEE2E2] p-2.5 text-[10px] text-[#991B1B]">
              {result.leakHits.map((hit, i) => (
                <div key={i}>
                  • Matched &ldquo;{hit.term}&rdquo; in {hit.location}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-[#7A7B7F]">Checked {result.checkedAt}</span>
            <button
              type="button"
              onClick={onClose}
              className="te-orange-btn px-4 py-1.5 font-mono text-[10px] font-bold uppercase text-white"
            >
              CLOSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
