import { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BellOff,
  BellRing,
  BookOpen,
  GitMerge,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BipolarInsight,
  FragmentItem,
  LoomQueueItem,
  OmOsState,
  RippleRadius,
  TopicKey,
} from '../types/omOs';
import {
  getIstTimeParts,
  inferTopic,
  isNoWrittenShareFlagged,
  isPastSleepCutoffIst,
  maskPrivateNumbers,
} from '../types/omOs';
import { LedDot, PanelScrews } from './TopicPrimitives';

interface BipolarOmWidgetProps {
  state: OmOsState;
  privacyMode: boolean;
  isOpen: boolean;
  activePole: 'adversary' | 'curiosity';
  onOpenChange: (open: boolean) => void;
  onPoleChange: (pole: 'adversary' | 'curiosity') => void;
  activePopup: BipolarInsight | null;
  onDismissPopup: () => void;
  onToggleQuiet: () => void;
  onSendFragmentToLoom: (fragment: FragmentItem) => string;
  onCreateLoom: (input: { thesis: string; topic: TopicKey; uncontracted?: boolean }) => string | null;
  onUpdateLoom: (
    id: string,
    patch: Partial<
      Pick<
        LoomQueueItem,
        'thesis' | 'objection' | 'weldAnalogy' | 'rippleRadius' | 'uncontracted' | 'topic' | 'status'
      >
    >
  ) => void;
  onWeldToFragment: (loomId: string) => void;
  onParkLane3: (loomId: string) => void;
  onSeedStoryVault: (loomId: string) => void;
  onCompost: (loomId: string) => void;
  onDeleteLoom: (loomId: string) => void;
  onUseCuriosityAsAnalogy: (question: string, answer: string) => void;
}

const RIPPLE_OPTIONS: Array<{ key: RippleRadius; label: string }> = [
  { key: 'tiny', label: 'TINY' },
  { key: 'local', label: 'LOCAL' },
  { key: 'venture', label: 'VENTURE' },
  { key: 'essay', label: 'ESSAY' },
];

export function BipolarOmWidget({
  state,
  privacyMode,
  isOpen,
  activePole,
  onOpenChange,
  onPoleChange,
  activePopup,
  onDismissPopup,
  onToggleQuiet,
  onSendFragmentToLoom,
  onCreateLoom,
  onUpdateLoom,
  onWeldToFragment,
  onParkLane3,
  onSeedStoryVault,
  onCompost,
  onDeleteLoom,
  onUseCuriosityAsAnalogy,
}: BipolarOmWidgetProps) {
  const [thesisDraft, setThesisDraft] = useState('');
  const [activeLoomId, setActiveLoomId] = useState<string | null>(null);

  // Curiosity / AI state (ephemeral notes, backed by POST /api/bipolar-curiosity)
  const [promptDraft, setPromptDraft] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [ephemeralNotes, setEphemeralNotes] = useState<
    Array<{ id: string; question: string; answer: string; time: string }>
  >([]);

  const isQuiet = Boolean(state.localState?.bipolarQuiet);
  const lane1 = state.lanes.lane1_cashflow;
  const openLoops = state.closeBeforeYouInvent.filter((l) => l.status === 'open');
  const pastCutoff = isPastSleepCutoffIst(new Date(), state.meta.sleepCutoffTarget);
  const istTime = getIstTimeParts().formatted;

  const missingShareLane1 = lane1.items.filter(
    (i) => !i.writtenShare || /internal|draft|unsigned|no written/i.test(i.writtenShare)
  );
  const unsharedParkedCount = state.lanes.lane3_parked.filter((p) =>
    isNoWrittenShareFlagged(p.reason)
  ).length;

  const activeLoomItems = state.loomQueue.filter((l) => l.status === 'raw');
  const selectedLoom =
    activeLoomItems.find((l) => l.id === activeLoomId) ?? activeLoomItems[0] ?? null;

  const rawFragments = state.fragments.filter((f) => f.status === 'raw').slice(0, 4);

  const handleLoadThesis = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = thesisDraft.trim();
    if (!trimmed) return;
    const id = onCreateLoom({
      thesis: trimmed,
      topic: inferTopic(trimmed),
      uncontracted: true,
    });
    if (id) setActiveLoomId(id);
    setThesisDraft('');
  };

  const handleCuriositySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = promptDraft.trim();
    if (!prompt || loadingAi) return;
    setAiError(null);
    setLoadingAi(true);

    // Build safe context hint without leaking private INR amounts when PRIVACY is ON
    const rawHint = `Lane 1 active: ${lane1.items.length}/${lane1.maxCap}; Open loops: ${openLoops.length}; Raw fragments: ${state.fragments.length}`;
    const contextHint = maskPrivateNumbers(rawHint, privacyMode);

    try {
      const res = await fetch('/api/bipolar-curiosity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, contextHint }),
      });

      const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };

      if (!res.ok || !data.answer) {
        setAiError(
          data.error ||
            `Request failed (HTTP ${res.status}). Verify the server Gemini API secret is configured.`
        );
        return;
      }

      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setEphemeralNotes((prev) => [
        { id: `cur-${Date.now()}`, question: prompt, answer: data.answer!, time },
        ...prev.slice(0, 5),
      ]);
      setPromptDraft('');
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Network error reaching /api/bipolar-curiosity.'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {/* NON-STACKING 1-2 LINE AUTO-POPUP INSIGHT CARD */}
      {!isOpen && activePopup && (
        <div
          role="status"
          aria-live="polite"
          className="te-panel w-[310px] max-w-[calc(100vw-2rem)] p-3 shadow-[0_8px_24px_rgba(20,20,22,0.16)]"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <LedDot tone="orange" className="!h-[6px] !w-[6px]" />
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#FF4D00]">
                bipolar_om · {activePopup.tag}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleQuiet}
                className="rounded-[3px] border border-[#C7C6C1] bg-[#F5F4F0] px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase text-[#55565A] hover:border-[#9E9D98]"
                title="Mute automatic pop-ups"
              >
                QUIET
              </button>
              <button
                type="button"
                onClick={onDismissPopup}
                className="rounded-[3px] p-0.5 text-[#66676B] hover:bg-[#E4E3DE] hover:text-[#1E1F21]"
                aria-label="Dismiss insight"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="text-[12px] leading-snug text-[#1E1F21]">
            {maskPrivateNumbers(activePopup.text, privacyMode)}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-mono text-[9px] text-[#7A7B7F] tabular-nums">
              {activePopup.createdAt} · 0 XP
            </span>
            <button
              type="button"
              onClick={() => {
                onPoleChange('adversary');
                onOpenChange(true);
              }}
              className="font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#FF4D00] hover:underline"
            >
              OPEN DRAWER →
            </button>
          </div>
        </div>
      )}

      {/* DUAL-POLE POP-UP DRAWER */}
      {isOpen && (
        <section
          aria-label="bipolar_om dual-pole drawer"
          className="te-panel flex max-h-[min(76vh,580px)] w-[390px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden p-3.5 shadow-[0_14px_36px_rgba(20,20,22,0.22)]"
        >
          <PanelScrews inset="p-1.5" />

          {/* Drawer Header */}
          <div className="relative z-10 mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <LedDot tone="orange" className="!h-[6px] !w-[6px]" />
                <LedDot tone="green" className="!h-[6px] !w-[6px]" />
              </div>
              <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#1E1F21]">
                bipolar_om
              </span>
              <span className="rounded-[3px] border border-[#C6C5C0] bg-[#E5E4E0] px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase text-[#55565A]">
                0 XP
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleQuiet}
                className={`te-hw-btn flex items-center gap-1 px-2 py-1 font-mono text-[9px] font-semibold uppercase ${
                  isQuiet ? 'text-[#B91C1C]' : 'text-[#55565A]'
                }`}
                title="Mute/unmute automatic 35% pop-ups (manual open always works)"
              >
                {isQuiet ? <BellOff className="h-3 w-3" /> : <BellRing className="h-3 w-3" />}
                <span>{isQuiet ? 'MUTED' : 'QUIET'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="te-hw-btn p-1 text-[#55565A] hover:text-[#1E1F21]"
                aria-label="Close bipolar_om drawer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Dual-Pole Switcher */}
          <div className="te-well relative z-10 mb-3 grid grid-cols-2 gap-1 p-[3px]">
            <button
              type="button"
              onClick={() => onPoleChange('adversary')}
              className={`flex items-center justify-center gap-1.5 rounded-[4px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-all ${
                activePole === 'adversary'
                  ? 'bg-[#FAFAF8] text-[#1E1F21] shadow-[0_1px_2px_rgba(0,0,0,0.12)]'
                  : 'text-[#66676B] hover:text-[#1E1F21]'
              }`}
            >
              <LedDot tone={activePole === 'adversary' ? 'orange' : 'off'} className="!h-[5px] !w-[5px]" />
              <span>ADVERSARY</span>
            </button>
            <button
              type="button"
              onClick={() => onPoleChange('curiosity')}
              className={`flex items-center justify-center gap-1.5 rounded-[4px] py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-all ${
                activePole === 'curiosity'
                  ? 'bg-[#FAFAF8] text-[#1E1F21] shadow-[0_1px_2px_rgba(0,0,0,0.12)]'
                  : 'text-[#66676B] hover:text-[#1E1F21]'
              }`}
            >
              <LedDot tone={activePole === 'curiosity' ? 'green' : 'off'} className="!h-[5px] !w-[5px]" />
              <span>CURIOSITY / AI</span>
            </button>
          </div>

          {/* Drawer Body */}
          <div className="relative z-10 flex-1 space-y-3 overflow-y-auto pr-0.5">
            {activePole === 'adversary' ? (
              <>
                {/* Live Critique Strip */}
                <div className="te-subcard space-y-2 p-2.5">
                  <div className="flex items-center justify-between font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#66676B]">
                    <span>LIVE OM TWIN READOUT</span>
                    <span>
                      LANE 1: {lane1.items.length}/{lane1.maxCap}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] leading-snug text-[#2A2B2F]">
                    {pastCutoff && (
                      <div className="flex items-start gap-1.5 rounded-[4px] border border-[#D97706]/50 bg-[#FEF3C7] px-2 py-1 text-[#92400E]">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          Past {state.meta.sleepCutoffTarget} IST ({istTime}). Stop opening new loops tonight.
                        </span>
                      </div>
                    )}

                    <p>
                      <span className="font-mono text-[9px] font-bold text-[#FF4D00]">SHARES:</span>{' '}
                      {missingShareLane1.length > 0
                        ? maskPrivateNumbers(
                            `${missingShareLane1.map((i) => i.name.split('(')[0].trim()).join(', ')} lack signed written shares. (${unsharedParkedCount} parked also flagged.)`,
                            privacyMode
                          )
                        : 'All active Lane 1 slots carry signed share lines.'}
                    </p>

                    <p>
                      <span className="font-mono text-[9px] font-bold text-[#1E1F21]">CLOSURES:</span>{' '}
                      {openLoops.length > 0
                        ? maskPrivateNumbers(
                            `${openLoops.length} Boss Quests open — top: ${openLoops[0].venture} (${openLoops[0].metric}).`,
                            privacyMode
                          )
                        : 'All Boss Quests closed.'}
                    </p>
                  </div>
                </div>

                {/* New Thesis Input */}
                <form onSubmit={handleLoadThesis} className="te-subcard flex items-center gap-2 px-2.5 py-2">
                  <span className="font-mono text-[11px] font-bold text-[#FF4D00]">&gt;</span>
                  <input
                    type="text"
                    value={thesisDraft}
                    onChange={(e) => setThesisDraft(e.target.value)}
                    placeholder="challenge a thought or impulse..."
                    className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-[#1E1F21] placeholder:text-[#86878B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="te-hw-btn px-2 py-1 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                  >
                    LOAD
                  </button>
                </form>

                {/* Quick Pull From Raw Fragments */}
                {rawFragments.length > 0 && (
                  <div>
                    <p className="mb-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#66676B]">
                      RAW FRAGMENTS ({state.fragments.length})
                    </p>
                    <div className="space-y-1.5">
                      {rawFragments.map((frag) => (
                        <div
                          key={frag.id}
                          className="flex items-center justify-between gap-2 rounded-[5px] border border-[#CECDC8] bg-[#F7F6F3] px-2.5 py-1.5"
                        >
                          <span className="truncate text-[11px] text-[#1E1F21]">
                            {maskPrivateNumbers(frag.text, privacyMode)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const id = onSendFragmentToLoom(frag);
                              setActiveLoomId(id);
                            }}
                            className="shrink-0 font-mono text-[9px] font-bold uppercase text-[#FF4D00] hover:underline"
                          >
                            EXAMINE
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active Loom Triage Card (Zero-XP Actions, Never Auto-Mutates Lane 1) */}
                {selectedLoom && (
                  <div className="te-subcard space-y-2.5 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-semibold leading-snug text-[#1E1F21]">
                        {maskPrivateNumbers(selectedLoom.thesis, privacyMode)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onDeleteLoom(selectedLoom.id)}
                        className="shrink-0 text-[#86878B] hover:text-[#DC2626]"
                        title="Remove from triage queue"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[9px] font-semibold uppercase text-[#55565A]">
                        <input
                          type="checkbox"
                          checked={selectedLoom.uncontracted}
                          onChange={(e) =>
                            onUpdateLoom(selectedLoom.id, { uncontracted: e.target.checked })
                          }
                          className="accent-[#DC2626]"
                        />
                        <span>No Written Share</span>
                      </label>
                      {selectedLoom.uncontracted && (
                        <span className="rounded-[3px] border border-[#DC2626]/40 bg-[#FEE2E2] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-[#B91C1C]">
                          STAMPED
                        </span>
                      )}
                    </div>

                    <textarea
                      rows={2}
                      value={selectedLoom.objection}
                      onChange={(e) =>
                        onUpdateLoom(selectedLoom.id, { objection: e.target.value })
                      }
                      placeholder="Adversary objection: what breaks, who pays, where's the signed share?"
                      className="w-full resize-none rounded-[4px] border border-[#C8C7C2] bg-white px-2 py-1.5 font-mono text-[10px] text-[#1E1F21] placeholder:text-[#8E8F93] focus:border-[#FF4D00] focus:outline-none"
                    />

                    <textarea
                      rows={2}
                      value={selectedLoom.weldAnalogy}
                      onChange={(e) =>
                        onUpdateLoom(selectedLoom.id, { weldAnalogy: e.target.value })
                      }
                      placeholder="Cross-domain analogy / weld note..."
                      className="w-full resize-none rounded-[4px] border border-[#C8C7C2] bg-white px-2 py-1.5 font-mono text-[10px] text-[#1E1F21] placeholder:text-[#8E8F93] focus:border-[#FF4D00] focus:outline-none"
                    />

                    <div className="flex items-center gap-1">
                      {RIPPLE_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            onUpdateLoom(selectedLoom.id, { rippleRadius: opt.key })
                          }
                          className={`flex-1 rounded-[3px] border py-1 font-mono text-[8px] font-semibold uppercase ${
                            selectedLoom.rippleRadius === opt.key
                              ? 'border-[#1E1F21] bg-[#1E1F21] text-white'
                              : 'border-[#C8C7C2] bg-[#F5F4F0] text-[#66676B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {/* 4 Zero-XP Triage Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onWeldToFragment(selectedLoom.id)}
                        className="te-hw-btn flex items-center justify-center gap-1 px-2 py-1.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        <GitMerge className="h-3 w-3 text-[#FF4D00]" />
                        <span>Weld to Fragment</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onParkLane3(selectedLoom.id)}
                        className="te-hw-btn flex items-center justify-center gap-1 px-2 py-1.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        <Archive className="h-3 w-3 text-[#15803D]" />
                        <span>Park Lane 3</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSeedStoryVault(selectedLoom.id)}
                        className="te-hw-btn flex items-center justify-center gap-1 px-2 py-1.5 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        <BookOpen className="h-3 w-3 text-[#CA8A04]" />
                        <span>Seed Story Vault</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onCompost(selectedLoom.id)}
                        className="te-hw-btn flex items-center justify-center gap-1 px-2 py-1.5 font-mono text-[9px] font-semibold uppercase text-[#66676B]"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Compost</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeLoomItems.length === 0 && rawFragments.length === 0 && (
                  <p className="py-3 text-center font-mono text-[10px] text-[#7A7B7F]">
                    Zero pending triage items. Load a thought above or drop one in DAILY LOG → THOUGHT.
                  </p>
                )}
              </>
            ) : (
              /* ================= CURIOSITY / AI TAB (Live Gemini API) ================= */
              <div className="space-y-2.5">
                <p className="font-mono text-[10px] leading-snug text-[#55565A]">
                  Ask off-lane questions (neuroscience, Jung, systems, AI). Ephemeral notes stay outside Lane 1. Save useful lines as analogies (0 XP).
                </p>

                <form onSubmit={handleCuriositySubmit} className="te-subcard flex items-center gap-2 px-2.5 py-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                  <input
                    type="text"
                    value={promptDraft}
                    onChange={(e) => setPromptDraft(e.target.value)}
                    placeholder="e.g. motor vs sensory neurons..."
                    disabled={loadingAi}
                    className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-[#1E1F21] placeholder:text-[#86878B] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={loadingAi || !promptDraft.trim()}
                    className="te-orange-btn flex h-7 w-7 shrink-0 items-center justify-center text-white disabled:opacity-45"
                    aria-label="Send curiosity question"
                  >
                    {loadingAi ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3 w-3" />
                    )}
                  </button>
                </form>

                {aiError && (
                  <div className="rounded-[5px] border border-[#DC2626]/50 bg-[#FEE2E2] p-2.5 font-mono text-[10px] leading-snug text-[#991B1B]">
                    <span className="font-bold uppercase">API ERROR: </span>
                    {aiError}
                  </div>
                )}

                {ephemeralNotes.length === 0 && !aiError && !loadingAi && (
                  <div className="te-well p-3 text-center font-mono text-[10px] text-[#66676B]">
                    Live answers via server route <span className="font-semibold text-[#1E1F21]">/api/bipolar-curiosity</span>. Never awards XP or mutates Lane 1.
                  </div>
                )}

                {ephemeralNotes.map((note) => (
                  <div key={note.id} className="te-subcard space-y-2 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#1E1F21]">
                        Q: {note.question}
                      </span>
                      <span className="shrink-0 font-mono text-[9px] text-[#7A7B7F] tabular-nums">
                        {note.time}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-[#2C2D31]">
                      {maskPrivateNumbers(note.answer, privacyMode)}
                    </p>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="font-mono text-[9px] text-[#7A7B7F]">EPHEMERAL · 0 XP</span>
                      <button
                        type="button"
                        onClick={() => onUseCuriosityAsAnalogy(note.question, note.answer)}
                        className="te-hw-btn flex items-center gap-1 px-2 py-1 font-mono text-[9px] font-semibold uppercase text-[#1E1F21]"
                      >
                        <GitMerge className="h-3 w-3 text-[#FF4D00]" />
                        <span>Use as Analogy</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* DOCKED BOTTOM-RIGHT HARDWARE PILL */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onOpenChange(!isOpen)}
          className={`flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.06em] transition-all ${
            isOpen
              ? 'border-[#141517] bg-[#1E1F22] text-[#F4F3EF] shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
              : 'border-[#B4B3AD] bg-gradient-to-b from-[#FAF9F6] to-[#E6E5E1] text-[#1E1F21] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(20,20,22,0.14)] hover:border-[#8F8E89]'
          }`}
          aria-expanded={isOpen}
          aria-label="Open bipolar_om live insight drawer"
        >
          <span className="flex items-center gap-1">
            <LedDot tone="orange" className="!h-[6px] !w-[6px]" />
            <LedDot tone={isQuiet ? 'off' : 'green'} className="!h-[6px] !w-[6px]" />
          </span>
          <span>bipolar_om</span>
          {activeLoomItems.length > 0 && (
            <span className="rounded-full bg-[#FF4D00] px-1.5 py-0.2 font-mono text-[9px] font-bold text-white tabular-nums">
              {activeLoomItems.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
