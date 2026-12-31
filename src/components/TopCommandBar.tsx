import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { AppTab, OmOsMeta, SleepLogEntry } from '../types/omOs';
import { computeLevelInfo, getIstTimeParts, isPastSleepCutoffIst } from '../types/omOs';
import { LedDot, PanelScrews } from './TopicPrimitives';

interface TopCommandBarProps {
  meta: OmOsMeta;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  xp: number;
  xpPulseKey: number;
  sleepLog: SleepLogEntry[];
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  onToggleTodaySleep: () => void;
  onToggleSleepDay: (day: string) => void;
  onUpdateSleepTarget: (target: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRunFirewallCheck: () => void;
  onRequestReset: () => void;
}

const TABS: Array<{ id: AppTab; label: string }> = [
  { id: 'today', label: 'TODAY' },
  { id: 'arena', label: 'ARENA' },
  { id: 'loot', label: 'LOOT' },
];

export function TopCommandBar({
  meta,
  activeTab,
  onSelectTab,
  xp,
  xpPulseKey,
  sleepLog,
  privacyMode,
  onTogglePrivacy,
  onToggleTodaySleep,
  onToggleSleepDay,
  onUpdateSleepTarget,
  onExportJson,
  onImportJson,
  onRunFirewallCheck,
  onRequestReset,
}: TopCommandBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sleepRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [targetDraft, setTargetDraft] = useState(meta.sleepCutoffTarget);
  const [pulsing, setPulsing] = useState(false);

  const [istInfo, setIstInfo] = useState(() => ({
    formatted: getIstTimeParts().formatted,
    pastCutoff: isPastSleepCutoffIst(new Date(), meta.sleepCutoffTarget),
  }));

  useEffect(() => {
    setTargetDraft(meta.sleepCutoffTarget);
  }, [meta.sleepCutoffTarget]);

  useEffect(() => {
    const tick = () => {
      setIstInfo({
        formatted: getIstTimeParts().formatted,
        pastCutoff: isPastSleepCutoffIst(new Date(), meta.sleepCutoffTarget),
      });
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [meta.sleepCutoffTarget]);

  useEffect(() => {
    if (xpPulseKey === 0) return;
    setPulsing(true);
    const t = window.setTimeout(() => setPulsing(false), 480);
    return () => window.clearTimeout(t);
  }, [xpPulseKey]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (sleepRef.current && !sleepRef.current.contains(e.target as Node)) setSleepOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const levelInfo = computeLevelInfo(xp);
  const streakCount = sleepLog.filter((s) => s.onTime).length;
  const xpToNext = Math.max(0, levelInfo.nextLevelXp - levelInfo.currentLevelXp);
  const xpSegments = 18;
  const filledXpSegments = Math.round((levelInfo.pct / 100) * xpSegments);

  const dayAbbr = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <header className="sticky top-0 z-30 border-b border-[#C5C4BF] bg-[#E7E6E2]/95 px-3 pb-2.5 pt-2.5 backdrop-blur-xs sm:px-5">
      <div className="mx-auto max-w-[1440px]">
        {/* Main Hardware Instrument Deck */}
        <div className="te-panel px-3 py-2.5 sm:px-4">
          <PanelScrews inset="p-1" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 lg:flex-nowrap">
            {/* LEFT: Dot-matrix LCD Brand + Quarter pill + green LED */}
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTab('today')}
                className="te-lcd-display px-3.5 py-2 text-left transition-opacity hover:opacity-95"
                title="Om OS v1.0 Command Deck"
              >
                <span className="block font-mono text-[15px] font-bold tracking-[0.14em] text-[#F4F3EF] sm:text-[17px]">
                  OM OS v{meta.version}
                </span>
              </button>

              <div className="flex flex-col items-start gap-1.5">
                <span className="rounded-[4px] bg-[#FF4D00] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                  {meta.quarter}
                </span>
                <div className="flex items-center gap-1.5 pl-0.5">
                  <LedDot tone={istInfo.pastCutoff ? 'orange' : 'green'} />
                  <span className="font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-[#6A6B6F] tabular-nums">
                    {istInfo.formatted} IST
                  </span>
                </div>
              </div>
            </div>

            {/* CENTER-LEFT: Mechanical Push-Button Tab Strip */}
            <nav
              aria-label="Primary views"
              className="te-well grid grid-cols-3 gap-0 overflow-hidden p-[3px]"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex items-center justify-center rounded-[5px] px-4 py-2 font-mono text-[12px] font-semibold tracking-[0.1em] transition-all sm:px-5 ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FAF9F6] to-[#EAE9E4] text-[#1E1F21] shadow-[0_1px_3px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]'
                        : 'text-[#626367] hover:bg-[#E1E0DC]/70 hover:text-[#1E1F21]'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="te-led te-led-orange !absolute right-1.5 top-1.5 !h-[5px] !w-[5px]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="whitespace-nowrap">[ {tab.label} ]</span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-1 right-1 h-[3px] rounded-full bg-[#FF4D00]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* CENTER-RIGHT: LVL + Vertical Orange Segmented XP Bar */}
            <div className={`flex min-w-[168px] flex-col gap-1 ${pulsing ? 'te-xp-pulse' : ''}`}>
              <div className="flex items-baseline justify-between font-mono text-[11px] font-semibold text-[#1E1F21] tabular-nums">
                <span>LVL {String(levelInfo.level).padStart(2, '0')}</span>
                <span className="text-[#5F6063]">
                  {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp}
                </span>
              </div>
              <div className="flex items-center gap-[2px] rounded-[3px] border border-[#C6C5C0] bg-[#DCDBD6] p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.1)]">
                {Array.from({ length: xpSegments }).map((_, idx) => {
                  const on = idx < filledXpSegments;
                  return (
                    <span
                      key={idx}
                      className="h-3 flex-1 rounded-[1.5px] transition-colors duration-200"
                      style={{
                        backgroundColor: on ? '#FF4D00' : '#CBCAC4',
                      }}
                    />
                  );
                })}
              </div>
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[#66676B] tabular-nums">
                +{xpToNext} XP TO LVL {String(levelInfo.level + 1).padStart(2, '0')}
              </span>
            </div>

            {/* RIGHT: Sleep 00:30 7-LEDs, Physical Privacy Switch, Screwed Import/Export */}
            <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
              {/* Sleep 00:30 7-LED Strip */}
              <div className="relative" ref={sleepRef}>
                <div className="flex flex-col items-start gap-1">
                  <button
                    type="button"
                    onClick={() => setSleepOpen((o) => !o)}
                    className="flex items-center gap-1 font-mono text-[11px] font-semibold tracking-[0.04em] text-[#1E1F21] transition-opacity hover:opacity-75"
                    title="Manage Sleep Cutoff & 7-Day Consistency"
                  >
                    <Moon className="h-3 w-3 text-[#66676B]" />
                    <span>SLEEP {meta.sleepCutoffTarget}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    {sleepLog.map((entry, idx) => (
                      <button
                        key={entry.day}
                        type="button"
                        onClick={() => onToggleSleepDay(entry.day)}
                        className="flex flex-col items-center gap-0.5 transition-transform hover:scale-110"
                        title={`${entry.day}: ${entry.onTime ? 'On time' : 'Missed'} — click to toggle`}
                      >
                        <LedDot tone={entry.onTime ? 'green' : 'off'} />
                        <span className="font-mono text-[8px] font-semibold text-[#66676B]">
                          {dayAbbr[idx] ?? entry.day[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[#66676B] tabular-nums">
                    {streakCount}/7 STREAK
                  </span>
                </div>

                {sleepOpen && (
                  <div className="te-panel absolute right-0 top-full z-50 mt-2.5 w-64 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1E1F21]">
                        Sleep Cutoff ({meta.sleepCutoffTarget} IST)
                      </span>
                      <button
                        type="button"
                        onClick={onToggleTodaySleep}
                        className="te-hw-btn px-2 py-0.5 font-mono text-[9px] font-semibold text-[#1E1F21]"
                      >
                        TOGGLE TODAY
                      </button>
                    </div>
                    <div className="mb-3 grid grid-cols-7 gap-1">
                      {sleepLog.map((entry) => (
                        <button
                          key={entry.day}
                          type="button"
                          onClick={() => onToggleSleepDay(entry.day)}
                          className={`flex flex-col items-center gap-1 rounded-[4px] border py-1.5 font-mono text-[9px] font-semibold ${
                            entry.onTime
                              ? 'border-[#15803D] bg-[#DCFCE7] text-[#15803D]'
                              : 'border-[#C9C8C3] bg-[#F6F5F2] text-[#66676B]'
                          }`}
                        >
                          <LedDot tone={entry.onTime ? 'green' : 'off'} className="!h-1.5 !w-1.5" />
                          <span>{entry.day.slice(0, 2)}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={targetDraft}
                        onChange={(e) => setTargetDraft(e.target.value)}
                        className="flex-1 rounded-[4px] border border-[#BDBCB7] bg-[#FAFAF8] px-2 py-1 font-mono text-[11px] text-[#1E1F21]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (targetDraft) onUpdateSleepTarget(targetDraft);
                          setSleepOpen(false);
                        }}
                        className="te-orange-btn px-2.5 py-1 font-mono text-[10px] font-bold text-white"
                      >
                        SET
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Physical Sliding PRIVACY Toggle Switch */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1E1F21]">
                  PRIVACY
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={privacyMode}
                  aria-label="Toggle Privacy Mode blur"
                  onClick={onTogglePrivacy}
                  className="te-switch-track relative flex h-[28px] w-[54px] items-center rounded-full p-[3px] transition-colors"
                  title={privacyMode ? 'Privacy ON — private numbers blurred' : 'Privacy OFF — click to blur private numbers'}
                >
                  <span
                    className={`h-[20px] w-[20px] rounded-full transition-transform duration-200 ${
                      privacyMode
                        ? 'te-switch-thumb-on translate-x-[26px]'
                        : 'te-switch-thumb-off translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* IMPORT / EXPORT Screwed Square Icon Buttons + Utility Menu */}
              <div className="flex flex-col items-center gap-1">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#55565A]">
                  IMPORT / EXPORT
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportJson(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="te-hw-btn relative flex h-9 w-9 items-center justify-center text-[#1E1F21]"
                    title="Import JSON (raw seed safe)"
                    aria-label="Import JSON"
                  >
                    <span className="te-screw !absolute left-[2px] top-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute right-[2px] top-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute bottom-[2px] left-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute bottom-[2px] right-[2px] !h-[4px] !w-[4px]" />
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onExportJson}
                    className="te-hw-btn relative flex h-9 w-9 items-center justify-center text-[#1E1F21]"
                    title="Export JSON backup"
                    aria-label="Export JSON"
                  >
                    <span className="te-screw !absolute left-[2px] top-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute right-[2px] top-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute bottom-[2px] left-[2px] !h-[4px] !w-[4px]" />
                    <span className="te-screw !absolute bottom-[2px] right-[2px] !h-[4px] !w-[4px]" />
                    <ArrowUpFromLine className="h-3.5 w-3.5" />
                  </button>

                  {/* Compact Utility Menu (0-Leak Audit & Reset) */}
                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      onClick={() => setMenuOpen((o) => !o)}
                      className="te-hw-btn flex h-9 w-7 items-center justify-center text-[#55565A] hover:text-[#1E1F21]"
                      title="System utilities"
                      aria-label="System utilities"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </button>
                    {menuOpen && (
                      <div className="te-panel absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden p-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onRunFirewallCheck();
                          }}
                          className="flex w-full items-center gap-2 rounded-[5px] px-2.5 py-2 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#1E1F21] hover:bg-[#E4E3DE]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
                          <span>0-Leak Audit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onRequestReset();
                          }}
                          className="flex w-full items-center gap-2 rounded-[5px] px-2.5 py-2 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#DC2626] hover:bg-[#FEE2E2]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset to Seed</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Past-00:30 IST Guardrail Cue */}
        {istInfo.pastCutoff && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-[6px] border border-[#D97706]/50 bg-[#FEF3C7]/85 px-3 py-1.5 font-mono text-[10px] font-semibold text-[#92400E]">
            <div className="flex items-center gap-2">
              <LedDot tone="orange" />
              <span>
                PAST {meta.sleepCutoffTarget} IST CUTOFF ({istInfo.formatted}) — GUARDRAIL ACTIVE: Park new thoughts in Lane 3 and wrap up.
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTodaySleep}
              className="rounded-[3px] border border-[#B45309]/40 bg-white/70 px-2 py-0.5 text-[9px] uppercase hover:bg-white"
            >
              Log Sleep
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
