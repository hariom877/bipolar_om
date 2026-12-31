import { useState, useEffect, useCallback, useRef } from 'react';
import { DEFAULT_DAILY_QUESTS, OM_OS_SEED_V1 } from '../data/seedData';
import type {
  ActiveLaneItem,
  BipolarInsight,
  ClosingLoop,
  CommissionEntry,
  DailyQuestItem,
  FirewallCheckResult,
  FragmentItem,
  GamificationState,
  LoomQueueItem,
  LoopPriority,
  MilestoneStatus,
  OmOsState,
  ParkedLaneItem,
  RippleRadius,
  SporeItem,
  StoryStatus,
  StoryVaultItem,
  TimeLogEntry,
  TopicKey,
  XpFloatEvent,
} from '../types/omOs';
import {
  computeLevelInfo,
  getIstTimeParts,
  isNoWrittenShareFlagged,
  isPastSleepCutoffIst,
  TOPIC_MAP,
} from '../types/omOs';

const STORAGE_KEY = 'om_os_v1_state';
const PRIVACY_KEY = 'om_os_v1_privacy_mode';
const POPUP_CHANCE = 0.35;
const POPUP_COOLDOWN_MS = 120_000; // 2 minutes

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function nowTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function createDefaultGamification(): GamificationState {
  return {
    xp: 0,
    rewardedIds: [],
    dailyQuestDate: todayIsoDate(),
    dailyQuests: DEFAULT_DAILY_QUESTS.map((q) => ({ ...q })),
    timeLog: [],
  };
}

function createInitialState(): OmOsState {
  const seedClone = JSON.parse(JSON.stringify(OM_OS_SEED_V1)) as OmOsState;
  return {
    ...seedClone,
    fragments: [],
    spores: [],
    loomQueue: [],
    localState: {
      commissions: [],
      guardrailCheckIns: {},
      activeSkillBucket: seedClone.skillTree.buckets[0]?.bucket ?? 'Physical',
      checkInDate: todayIsoDate(),
      gamification: createDefaultGamification(),
      bipolarQuiet: false,
      lastPopupAt: 0,
    },
  };
}

function migrateDailyQuests(gam: GamificationState, today: string): GamificationState {
  if (gam.dailyQuestDate === today) return gam;
  return {
    ...gam,
    dailyQuestDate: today,
    dailyQuests: gam.dailyQuests.map((q) => ({ ...q, done: false })),
  };
}

/**
 * Normalizes imported JSON or localStorage data.
 * When `fallbackPrev` is supplied (e.g., during Import JSON of a raw om_os_seed_v1.json),
 * missing `fragments`, `spores`, `loomQueue`, and `localState` fields safely default
 * to the existing local state instead of clobbering user edits.
 */
export function normalizeImportedState(raw: unknown, fallbackPrev?: OmOsState): OmOsState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure: expected an object.');
  }
  const obj = raw as Partial<OmOsState>;
  if (!obj.meta || !obj.lanes || !obj.closeBeforeYouInvent || !obj.storyVault) {
    throw new Error('Missing required Om OS v1.0 keys (meta, lanes, closeBeforeYouInvent, storyVault).');
  }
  if (!obj.lanes.lane1_cashflow || !obj.lanes.lane2_build || !Array.isArray(obj.lanes.lane3_parked)) {
    throw new Error('Invalid lanes schema in JSON file.');
  }

  const base = createInitialState();
  const prevLocal = fallbackPrev?.localState ?? base.localState!;
  const today = todayIsoDate();
  const hasLocal = obj.localState && typeof obj.localState === 'object';
  const rawLocal = hasLocal ? obj.localState! : undefined;
  const rawGam = rawLocal?.gamification;

  const normalizedGam: GamificationState = migrateDailyQuests(
    {
      xp:
        typeof rawGam?.xp === 'number' && Number.isFinite(rawGam.xp)
          ? Math.max(0, rawGam.xp)
          : prevLocal.gamification.xp,
      rewardedIds: Array.isArray(rawGam?.rewardedIds)
        ? rawGam.rewardedIds
        : prevLocal.gamification.rewardedIds,
      dailyQuestDate:
        typeof rawGam?.dailyQuestDate === 'string'
          ? rawGam.dailyQuestDate
          : prevLocal.gamification.dailyQuestDate || today,
      dailyQuests:
        Array.isArray(rawGam?.dailyQuests) && rawGam.dailyQuests.length > 0
          ? rawGam.dailyQuests
          : prevLocal.gamification.dailyQuests,
      timeLog: Array.isArray(rawGam?.timeLog) ? rawGam.timeLog : prevLocal.gamification.timeLog,
    },
    today
  );

  return {
    meta: {
      version: obj.meta.version ?? base.meta.version,
      owner: obj.meta.owner ?? base.meta.owner,
      quarter: obj.meta.quarter ?? base.meta.quarter,
      sleepCutoffTarget: obj.meta.sleepCutoffTarget ?? base.meta.sleepCutoffTarget,
      lastUpdated: obj.meta.lastUpdated ?? today,
    },
    closeBeforeYouInvent: Array.isArray(obj.closeBeforeYouInvent)
      ? obj.closeBeforeYouInvent
      : base.closeBeforeYouInvent,
    lanes: {
      lane1_cashflow: {
        maxCap: typeof obj.lanes.lane1_cashflow.maxCap === 'number' ? obj.lanes.lane1_cashflow.maxCap : 3,
        items: Array.isArray(obj.lanes.lane1_cashflow.items) ? obj.lanes.lane1_cashflow.items : [],
      },
      lane2_build: {
        maxCap: typeof obj.lanes.lane2_build.maxCap === 'number' ? obj.lanes.lane2_build.maxCap : 2,
        items: Array.isArray(obj.lanes.lane2_build.items) ? obj.lanes.lane2_build.items : [],
      },
      lane3_parked: Array.isArray(obj.lanes.lane3_parked) ? obj.lanes.lane3_parked : [],
    },
    personalUnlocks: obj.personalUnlocks ?? base.personalUnlocks,
    skillTree: obj.skillTree ?? base.skillTree,
    storyVault: Array.isArray(obj.storyVault) ? obj.storyVault : base.storyVault,
    psychoGuardrails: Array.isArray(obj.psychoGuardrails) ? obj.psychoGuardrails : base.psychoGuardrails,
    baselineMetricsDec2026: obj.baselineMetricsDec2026 ?? base.baselineMetricsDec2026,
    sleepLog: Array.isArray(obj.sleepLog) && obj.sleepLog.length > 0 ? obj.sleepLog : base.sleepLog,
    fragments: Array.isArray(obj.fragments)
      ? obj.fragments
      : fallbackPrev?.fragments ?? [],
    spores: Array.isArray(obj.spores)
      ? obj.spores
      : fallbackPrev?.spores ?? [],
    loomQueue: Array.isArray(obj.loomQueue)
      ? obj.loomQueue
      : fallbackPrev?.loomQueue ?? [],
    localState: {
      commissions: Array.isArray(rawLocal?.commissions)
        ? rawLocal!.commissions
        : prevLocal.commissions,
      guardrailCheckIns:
        rawLocal?.guardrailCheckIns && typeof rawLocal.guardrailCheckIns === 'object'
          ? rawLocal.guardrailCheckIns
          : prevLocal.guardrailCheckIns,
      activeSkillBucket: rawLocal?.activeSkillBucket ?? prevLocal.activeSkillBucket,
      checkInDate: rawLocal?.checkInDate ?? prevLocal.checkInDate ?? today,
      gamification: normalizedGam,
      bipolarQuiet:
        typeof rawLocal?.bipolarQuiet === 'boolean'
          ? rawLocal.bipolarQuiet
          : prevLocal.bipolarQuiet ?? false,
      lastPopupAt:
        typeof rawLocal?.lastPopupAt === 'number'
          ? rawLocal.lastPopupAt
          : prevLocal.lastPopupAt ?? 0,
    },
  };
}

function loadFromStorage(): OmOsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return normalizeImportedState(parsed);
  } catch {
    return createInitialState();
  }
}

function ensureLocalState(prev: OmOsState) {
  return (
    prev.localState ?? {
      commissions: [],
      guardrailCheckIns: {},
      activeSkillBucket: prev.skillTree.buckets[0]?.bucket ?? 'Physical',
      checkInDate: todayIsoDate(),
      gamification: createDefaultGamification(),
      bipolarQuiet: false,
      lastPopupAt: 0,
    }
  );
}

const FIREWALL_FORBIDDEN_TERMS = [
  'intern roster',
  'slack approval',
  'crm pipeline table',
  'plaintext password',
  'api_key',
  'sk-live-',
  'secret_key',
  'team task assignment',
  'employee payroll',
];

function buildAdversaryInsight(
  snapshot: OmOsState,
  trigger: 'quest' | 'log' | 'fragment'
): BipolarInsight {
  const candidates: Array<{ tag: string; text: string }> = [];
  const lane1Count = snapshot.lanes.lane1_cashflow.items.length;
  const lane1Cap = snapshot.lanes.lane1_cashflow.maxCap;
  const openLoops = snapshot.closeBeforeYouInvent.filter((l) => l.status === 'open');
  const unsharedLane1 = snapshot.lanes.lane1_cashflow.items.filter(
    (i) => !i.writtenShare || /internal|draft|unsigned|no written/i.test(i.writtenShare)
  );
  const flaggedParked = snapshot.lanes.lane3_parked.filter((p) => isNoWrittenShareFlagged(p.reason));
  const ist = getIstTimeParts();

  if (isPastSleepCutoffIst(new Date(), snapshot.meta.sleepCutoffTarget)) {
    candidates.push({
      tag: 'SLEEP CUTOFF',
      text: `Past ${snapshot.meta.sleepCutoffTarget} IST (${ist.formatted}). Finish-line leakage spikes late — park new thoughts in Lane 3 and close tabs.`,
    });
  }

  if (trigger === 'fragment') {
    candidates.push({
      tag: 'ZERO-XP CHECK',
      text: `Raw fragment captured. Before opening a build window: does this move ${openLoops[0]?.venture ?? 'Lane 1'} cashflow or wait in Lane 3?`,
    });
  }

  if (unsharedLane1.length > 0) {
    const names = unsharedLane1.map((i) => i.name.split('(')[0].trim()).join(' · ');
    candidates.push({
      tag: 'WRITTEN SHARE',
      text: `${names} still lacks a signed share line. First-Call Rule: one written line before session 2.`,
    });
  }

  if (openLoops.length > 0) {
    const top = openLoops[0];
    candidates.push({
      tag: `${openLoops.length} OPEN LOOPS`,
      text: `Top loop: ${top.venture} (${top.metric}). Close before inventing anything new.`,
    });
  }

  candidates.push({
    tag: `LANE 1: ${lane1Count}/${lane1Cap}`,
    text:
      lane1Count >= lane1Cap
        ? `Lane 1 is at HARD CAP (${lane1Count}/${lane1Cap}). Any new project requires closing or demoting an active slot first.`
        : `${lane1Cap - lane1Count} slot open in Lane 1. Guard it strictly for signed cashflow — ${flaggedParked.length} parked items still lack written share.`,
  });

  if (trigger === 'log') {
    candidates.push({
      tag: 'SIGNAL CHECK',
      text: `Log recorded. Was that a cash/contract/proof step, or just drafting activity? Baseline: ${snapshot.baselineMetricsDec2026.monthlySalesProgress} monthly sales.`,
    });
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? candidates[0];
  return {
    id: `bi-${Date.now()}`,
    pole: 'adversary',
    tag: pick.tag,
    text: pick.text,
    createdAt: nowTimeHHMM(),
  };
}

export function useOmOsStore() {
  const [state, setState] = useState<OmOsState>(() => loadFromStorage());
  const stateRef = useRef<OmOsState>(state);
  stateRef.current = state;

  const [privacyMode, setPrivacyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PRIVACY_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<{ message: string; tone: 'neutral' | 'accent' | 'warning' } | null>(null);
  const [xpPopups, setXpPopups] = useState<XpFloatEvent[]>([]);
  const [xpPulseKey, setXpPulseKey] = useState(0);
  const [activePopup, setActivePopup] = useState<BipolarInsight | null>(null);

  const showToast = useCallback((message: string, tone: 'neutral' | 'accent' | 'warning' = 'neutral') => {
    setToast({ message, tone });
  }, []);

  const spawnXpPopup = useCallback((amount: number, label: string, topic: TopicKey = 'omos') => {
    const id = `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const color = TOPIC_MAP[topic].hex;
    setXpPopups((prev) => [...prev.slice(-4), { id, amount, label, color }]);
    setXpPulseKey((k) => k + 1);
    window.setTimeout(() => {
      setXpPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1150);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(PRIVACY_KEY, String(privacyMode));
    } catch {
      // Ignore
    }
  }, [privacyMode]);

  const touch = useCallback((updater: (prev: OmOsState) => OmOsState) => {
    setState((prev) => {
      const next = updater(prev);
      const stamped = {
        ...next,
        meta: {
          ...next.meta,
          lastUpdated: todayIsoDate(),
        },
      };
      stateRef.current = stamped;
      return stamped;
    });
  }, []);

  // Automatic bipolar_om watcher (35% roll, 2-min cooldown, never stacks, skips when QUIET)
  const maybeTriggerBipolarPopup = useCallback(
    (trigger: 'quest' | 'log' | 'fragment', nextSnapshot: OmOsState) => {
      const ls = ensureLocalState(nextSnapshot);
      if (ls.bipolarQuiet) return;
      const now = Date.now();
      const last = ls.lastPopupAt ?? 0;
      if (now - last < POPUP_COOLDOWN_MS) return;
      if (Math.random() >= POPUP_CHANCE) return;

      const insight = buildAdversaryInsight(nextSnapshot, trigger);
      setActivePopup(insight);
      touch((prev) => {
        const curLs = ensureLocalState(prev);
        return {
          ...prev,
          localState: { ...curLs, lastPopupAt: now },
        };
      });
    },
    [touch]
  );

  const dismissPopup = useCallback(() => {
    setActivePopup(null);
  }, []);

  const toggleBipolarQuiet = useCallback(() => {
    let nextQuiet = false;
    touch((prev) => {
      const ls = ensureLocalState(prev);
      nextQuiet = !ls.bipolarQuiet;
      return {
        ...prev,
        localState: { ...ls, bipolarQuiet: nextQuiet },
      };
    });
    if (nextQuiet) setActivePopup(null);
    showToast(nextQuiet ? 'bipolar_om auto pop-ups muted.' : 'bipolar_om auto pop-ups active (35% / 2m).');
  }, [touch, showToast]);

  // Anti-farming XP award helper (never decrements XP; claims once per rewardKey)
  const awardXpOnce = useCallback(
    (rewardKey: string, amount: number, label: string, topic: TopicKey = 'omos') => {
      let granted = false;
      let leveledUpTo: number | null = null;

      setState((prev) => {
        const ls = ensureLocalState(prev);
        const gam = ls.gamification;
        if (gam.rewardedIds.includes(rewardKey)) return prev;

        const beforeLvl = computeLevelInfo(gam.xp).level;
        const nextXp = gam.xp + amount;
        const afterLvl = computeLevelInfo(nextXp).level;
        granted = true;
        if (afterLvl > beforeLvl) leveledUpTo = afterLvl;

        const stamped = {
          ...prev,
          localState: {
            ...ls,
            gamification: {
              ...gam,
              xp: nextXp,
              rewardedIds: [...gam.rewardedIds, rewardKey],
            },
          },
        };
        stateRef.current = stamped;
        return stamped;
      });

      if (granted) {
        spawnXpPopup(amount, label, topic);
        if (leveledUpTo !== null) {
          showToast(`LEVEL UP → LVL ${leveledUpTo}!`, 'accent');
        }
      }
      return granted;
    },
    [spawnXpPopup, showToast]
  );

  // Sleep Cutoff
  const getTodayDayLabel = (): string => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return names[new Date().getDay()] ?? 'Mon';
  };

  const toggleSleepDay = useCallback(
    (day: string) => {
      touch((prev) => ({
        ...prev,
        sleepLog: prev.sleepLog.map((entry) =>
          entry.day === day ? { ...entry, onTime: !entry.onTime } : entry
        ),
      }));
    },
    [touch]
  );

  const toggleTodaySleep = useCallback(() => {
    const todayLabel = getTodayDayLabel();
    touch((prev) => ({
      ...prev,
      sleepLog: prev.sleepLog.map((entry) =>
        entry.day === todayLabel ? { ...entry, onTime: !entry.onTime } : entry
      ),
    }));
  }, [touch]);

  const updateSleepCutoffTarget = useCallback(
    (target: string) => {
      touch((prev) => ({
        ...prev,
        meta: { ...prev.meta, sleepCutoffTarget: target },
      }));
      showToast(`Sleep cutoff updated to ${target} IST`);
    },
    [touch, showToast]
  );

  // Daily Quests (+25 XP each, date-scoped anti-farming key)
  const toggleDailyQuest = useCallback(
    (questId: string) => {
      const today = todayIsoDate();
      const prev = stateRef.current;
      const ls = ensureLocalState(prev);
      let completedQuest: DailyQuestItem | null = null;
      const nextQuests = ls.gamification.dailyQuests.map((q) => {
        if (q.id !== questId) return q;
        const nextDone = !q.done;
        if (nextDone) completedQuest = { ...q, done: true };
        return { ...q, done: nextDone };
      });
      const nextState: OmOsState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: today },
        localState: {
          ...ls,
          gamification: {
            ...ls.gamification,
            dailyQuestDate: today,
            dailyQuests: nextQuests,
          },
        },
      };
      stateRef.current = nextState;
      setState(nextState);

      if (completedQuest) {
        const q = completedQuest as DailyQuestItem;
        awardXpOnce(`dq:${today}:${q.id}`, 25, 'Daily Quest', q.topic);
        maybeTriggerBipolarPopup('quest', stateRef.current);
      }
    },
    [awardXpOnce, maybeTriggerBipolarPopup]
  );

  const addDailyQuest = useCallback(
    (title: string, topic: TopicKey) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newQuest: DailyQuestItem = {
        id: `dq-${Date.now()}`,
        title: trimmed,
        topic,
        done: false,
      };
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            gamification: {
              ...ls.gamification,
              dailyQuestDate: todayIsoDate(),
              dailyQuests: [...ls.gamification.dailyQuests, newQuest],
            },
          },
        };
      });
    },
    [touch]
  );

  const deleteDailyQuest = useCallback(
    (questId: string) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            gamification: {
              ...ls.gamification,
              dailyQuests: ls.gamification.dailyQuests.filter((q) => q.id !== questId),
            },
          },
        };
      });
    },
    [touch]
  );

  // 1-Line Time Log
  const addTimeLog = useCallback(
    (text: string, topic: TopicKey) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const today = todayIsoDate();
      const entry: TimeLogEntry = {
        id: `tl-${Date.now()}`,
        date: today,
        time: nowTimeHHMM(),
        topic,
        text: trimmed,
      };
      const prev = stateRef.current;
      const ls = ensureLocalState(prev);
      const nextState: OmOsState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: today },
        localState: {
          ...ls,
          gamification: {
            ...ls.gamification,
            timeLog: [entry, ...ls.gamification.timeLog],
          },
        },
      };
      stateRef.current = nextState;
      setState(nextState);
      maybeTriggerBipolarPopup('log', nextState);
    },
    [maybeTriggerBipolarPopup]
  );

  const deleteTimeLog = useCallback(
    (id: string) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            gamification: {
              ...ls.gamification,
              timeLog: ls.gamification.timeLog.filter((t) => t.id !== id),
            },
          },
        };
      });
    },
    [touch]
  );

  // Boss Quests / Close Before You Invent (+150 XP once per loop)
  const toggleLoopStatus = useCallback(
    (loopId: string) => {
      let closingTopic: TopicKey | null = null;
      touch((prev) => ({
        ...prev,
        closeBeforeYouInvent: prev.closeBeforeYouInvent.map((loop) => {
          if (loop.id !== loopId) return loop;
          const nextStatus = loop.status === 'open' ? 'closed' : 'open';
          if (nextStatus === 'closed') {
            const v = loop.venture.toLowerCase();
            closingTopic = v.includes('skybox')
              ? 'skybox'
              : v.includes('forest')
              ? 'fnh'
              : v.includes('hygiene')
              ? 'hygiene'
              : 'omos';
          }
          return {
            ...loop,
            status: nextStatus,
            closedAt: nextStatus === 'closed' ? todayIsoDate() : undefined,
          };
        }),
      }));
      if (closingTopic) {
        const awarded = awardXpOnce(`loop:${loopId}`, 150, 'Boss Quest', closingTopic);
        showToast(awarded ? 'Boss Quest claimed (+150 XP).' : 'Boss Quest closed.', 'accent');
      }
    },
    [touch, awardXpOnce, showToast]
  );

  const logLoopClosed = useCallback(
    (loopId: string) => {
      let topic: TopicKey = 'omos';
      touch((prev) => ({
        ...prev,
        closeBeforeYouInvent: prev.closeBeforeYouInvent.map((loop) => {
          if (loop.id !== loopId) return loop;
          const v = loop.venture.toLowerCase();
          topic = v.includes('skybox')
            ? 'skybox'
            : v.includes('forest')
            ? 'fnh'
            : v.includes('hygiene')
            ? 'hygiene'
            : 'omos';
          return { ...loop, status: 'closed', closedAt: todayIsoDate() };
        }),
      }));
      const awarded = awardXpOnce(`loop:${loopId}`, 150, 'Boss Quest', topic);
      showToast(awarded ? 'Boss Quest claimed (+150 XP).' : 'Boss Quest marked closed.', 'accent');
    },
    [touch, awardXpOnce, showToast]
  );

  const updateLoopMetric = useCallback(
    (loopId: string, metric: string) => {
      touch((prev) => ({
        ...prev,
        closeBeforeYouInvent: prev.closeBeforeYouInvent.map((loop) =>
          loop.id === loopId ? { ...loop, metric } : loop
        ),
      }));
    },
    [touch]
  );

  const addClosingLoop = useCallback(
    (input: { title: string; venture: string; priority: LoopPriority; metric: string }) => {
      const newLoop: ClosingLoop = {
        id: `loop-${Date.now()}`,
        title: input.title.trim(),
        venture: input.venture.trim() || 'General',
        priority: input.priority,
        status: 'open',
        metric: input.metric.trim() || 'Open loop',
        publish: false,
      };
      touch((prev) => ({
        ...prev,
        closeBeforeYouInvent: [newLoop, ...prev.closeBeforeYouInvent],
      }));
      showToast('Boss Quest added to queue.');
    },
    [touch, showToast]
  );

  const deleteClosingLoop = useCallback(
    (loopId: string) => {
      touch((prev) => ({
        ...prev,
        closeBeforeYouInvent: prev.closeBeforeYouInvent.filter((l) => l.id !== loopId),
      }));
    },
    [touch]
  );

  // Lane management
  const updateLaneItem = useCallback(
    (laneKey: 'lane1_cashflow' | 'lane2_build', itemId: string, patch: Partial<ActiveLaneItem>) => {
      touch((prev) => ({
        ...prev,
        lanes: {
          ...prev.lanes,
          [laneKey]: {
            ...prev.lanes[laneKey],
            items: prev.lanes[laneKey].items.map((item) =>
              item.id === itemId ? { ...item, ...patch } : item
            ),
          },
        },
      }));
    },
    [touch]
  );

  const parkLaneItem = useCallback(
    (laneKey: 'lane1_cashflow' | 'lane2_build', itemId: string, reason?: string) => {
      touch((prev) => {
        const found = prev.lanes[laneKey].items.find((i) => i.id === itemId);
        if (!found) return prev;
        const sharePrefix = found.writtenShare ? `${found.writtenShare}. ` : '';
        const newParked: ParkedLaneItem = {
          id: found.id.startsWith('p-') ? found.id : `p-${found.id}-${Date.now()}`,
          name: found.name,
          reason:
            reason?.trim() ||
            `${sharePrefix}Parked from ${laneKey === 'lane1_cashflow' ? 'Lane 1' : 'Lane 2'}: ${found.nextAction}`,
        };
        return {
          ...prev,
          lanes: {
            ...prev.lanes,
            [laneKey]: {
              ...prev.lanes[laneKey],
              items: prev.lanes[laneKey].items.filter((i) => i.id !== itemId),
            },
            lane3_parked: [newParked, ...prev.lanes.lane3_parked],
          },
        };
      });
      showToast('Parked safely in Lane 3.');
    },
    [touch, showToast]
  );

  const commitAddToActiveLane = useCallback(
    (
      laneKey: 'lane1_cashflow' | 'lane2_build',
      item: ActiveLaneItem,
      removeParkedId?: string,
      removeFromOtherLane?: 'lane1_cashflow' | 'lane2_build'
    ) => {
      touch((prev) => {
        const nextLanes = { ...prev.lanes };
        if (removeParkedId) {
          nextLanes.lane3_parked = nextLanes.lane3_parked.filter((p) => p.id !== removeParkedId);
        }
        if (removeFromOtherLane && removeFromOtherLane !== laneKey) {
          nextLanes[removeFromOtherLane] = {
            ...nextLanes[removeFromOtherLane],
            items: nextLanes[removeFromOtherLane].items.filter((i) => i.id !== item.id),
          };
        }
        nextLanes[laneKey] = {
          ...nextLanes[laneKey],
          items: [...nextLanes[laneKey].items, item],
        };
        return { ...prev, lanes: nextLanes };
      });
      showToast(`Added to ${laneKey === 'lane1_cashflow' ? 'Lane 1' : 'Lane 2'}.`, 'accent');
    },
    [touch, showToast]
  );

  const addParkedIdea = useCallback(
    (name: string, reason: string) => {
      const item: ParkedLaneItem = {
        id: `p-${Date.now()}`,
        name: name.trim(),
        reason: reason.trim() || 'Parked for future triage.',
      };
      touch((prev) => ({
        ...prev,
        lanes: {
          ...prev.lanes,
          lane3_parked: [item, ...prev.lanes.lane3_parked],
        },
      }));
      showToast('Parked safely in Lane 3.', 'accent');
    },
    [touch, showToast]
  );

  const deleteParkedItem = useCallback(
    (id: string) => {
      touch((prev) => ({
        ...prev,
        lanes: {
          ...prev.lanes,
          lane3_parked: prev.lanes.lane3_parked.filter((p) => p.id !== id),
        },
      }));
      showToast('Removed from Parked Vault.');
    },
    [touch, showToast]
  );

  // Raw Fragments & bipolar_om Loom Triage — strictly 0 XP, never auto-mutates Lane 1
  const addFragment = useCallback(
    (text: string, topic: TopicKey) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const today = todayIsoDate();
      const frag: FragmentItem = {
        id: `frag-${Date.now()}`,
        text: trimmed,
        topic,
        createdAt: `${today} ${nowTimeHHMM()}`,
        weldedNotes: [],
        status: 'raw',
      };
      const prev = stateRef.current;
      const nextState: OmOsState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: today },
        fragments: [frag, ...prev.fragments],
      };
      stateRef.current = nextState;
      setState(nextState);
      showToast('Thought captured to Fragments (0 XP).');
      maybeTriggerBipolarPopup('fragment', nextState);
    },
    [showToast, maybeTriggerBipolarPopup]
  );

  const deleteFragment = useCallback(
    (id: string) => {
      touch((prev) => ({
        ...prev,
        fragments: prev.fragments.filter((f) => f.id !== id),
      }));
    },
    [touch]
  );

  // Curiosity / AI -> Use as Analogy (0 XP, appends to fragments + spores, never touches Lane 1)
  const useCuriosityAsAnalogy = useCallback(
    (question: string, answer: string) => {
      const trimmedQ = question.trim();
      const trimmedA = answer.trim();
      if (!trimmedA) return;
      const timestamp = `${todayIsoDate()} ${nowTimeHHMM()}`;
      const frag: FragmentItem = {
        id: `frag-cur-${Date.now()}`,
        text: trimmedQ ? `${trimmedQ} -> ${trimmedA.slice(0, 180)}` : trimmedA.slice(0, 220),
        topic: 'story',
        createdAt: timestamp,
        weldedNotes: [trimmedA],
        status: 'raw',
      };
      const spore: SporeItem = {
        id: `spore-cur-${Date.now()}`,
        label: (trimmedQ || trimmedA).slice(0, 64),
        prompt: trimmedQ,
        analogy: trimmedA,
        rippleRadius: 'essay',
        topic: 'story',
        createdAt: timestamp,
      };
      touch((prev) => ({
        ...prev,
        fragments: [frag, ...prev.fragments],
        spores: [spore, ...prev.spores],
      }));
      showToast('Saved to Fragments & Spores as analogy (0 XP).');
    },
    [touch, showToast]
  );

  const sendFragmentToLoom = useCallback(
    (fragment: FragmentItem) => {
      const item: LoomQueueItem = {
        id: `loom-${Date.now()}`,
        thesis: fragment.text,
        objection: '',
        weldAnalogy: '',
        rippleRadius: 'tiny',
        topic: fragment.topic,
        uncontracted: true,
        status: 'raw',
        sourceFragmentId: fragment.id,
        createdAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
      };
      touch((prev) => ({
        ...prev,
        loomQueue: [item, ...prev.loomQueue],
      }));
      showToast('Loaded into ADVERSARY triage (0 XP).');
      return item.id;
    },
    [touch, showToast]
  );

  const createLoomItem = useCallback(
    (input: { thesis: string; topic: TopicKey; uncontracted?: boolean }) => {
      const trimmed = input.thesis.trim();
      if (!trimmed) return null;
      const item: LoomQueueItem = {
        id: `loom-${Date.now()}`,
        thesis: trimmed,
        objection: '',
        weldAnalogy: '',
        rippleRadius: 'tiny',
        topic: input.topic,
        uncontracted: input.uncontracted ?? true,
        status: 'raw',
        createdAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
      };
      touch((prev) => ({
        ...prev,
        loomQueue: [item, ...prev.loomQueue],
      }));
      return item.id;
    },
    [touch]
  );

  const updateLoomItem = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          LoomQueueItem,
          'thesis' | 'objection' | 'weldAnalogy' | 'rippleRadius' | 'uncontracted' | 'topic' | 'status'
        >
      >
    ) => {
      touch((prev) => ({
        ...prev,
        loomQueue: prev.loomQueue.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    [touch]
  );

  const addSporeRecord = useCallback(
    (label: string, analogy: string, rippleRadius: RippleRadius, topic: TopicKey, prompt = '') => {
      const spore: SporeItem = {
        id: `spore-${Date.now()}`,
        label: label.trim(),
        prompt,
        analogy: analogy.trim(),
        rippleRadius,
        topic,
        createdAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
      };
      touch((prev) => ({
        ...prev,
        spores: [spore, ...prev.spores],
      }));
    },
    [touch]
  );

  // Zero-XP triage dispositions inside bipolar_om ADVERSARY
  const loomWeldToFragment = useCallback(
    (loomId: string) => {
      touch((prev) => {
        const target = prev.loomQueue.find((l) => l.id === loomId);
        if (!target) return prev;
        const weldSummary = [
          target.objection ? `ADVERSARY: ${target.objection}` : '',
          target.weldAnalogy ? `ANALOGY (${target.rippleRadius}): ${target.weldAnalogy}` : '',
        ]
          .filter(Boolean)
          .join(' | ');

        let updatedFragments = prev.fragments;
        if (target.sourceFragmentId && prev.fragments.some((f) => f.id === target.sourceFragmentId)) {
          updatedFragments = prev.fragments.map((f) =>
            f.id === target.sourceFragmentId
              ? {
                  ...f,
                  status: 'welded' as const,
                  weldedNotes: [...(f.weldedNotes ?? []), weldSummary || target.thesis],
                }
              : f
          );
        } else {
          const newFrag: FragmentItem = {
            id: `frag-${Date.now()}`,
            text: target.thesis,
            topic: target.topic,
            createdAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
            weldedNotes: weldSummary ? [weldSummary] : [],
            status: 'welded',
          };
          updatedFragments = [newFrag, ...prev.fragments];
        }

        const nextSpores = target.weldAnalogy.trim()
          ? [
              {
                id: `spore-${Date.now()}`,
                label: target.thesis.slice(0, 60),
                prompt: target.objection,
                analogy: target.weldAnalogy,
                rippleRadius: target.rippleRadius,
                topic: target.topic,
                createdAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
              },
              ...prev.spores,
            ]
          : prev.spores;

        return {
          ...prev,
          fragments: updatedFragments,
          spores: nextSpores,
          loomQueue: prev.loomQueue.map((l) => (l.id === loomId ? { ...l, status: 'welded' } : l)),
        };
      });
      showToast('Welded to Fragment (0 XP).');
    },
    [touch, showToast]
  );

  const loomParkLane3 = useCallback(
    (loomId: string) => {
      touch((prev) => {
        const target = prev.loomQueue.find((l) => l.id === loomId);
        if (!target) return prev;
        const prefix = target.uncontracted ? 'NO WRITTEN SHARE — DO NOT OVER-INVEST. ' : '';
        const detail = [
          target.objection ? `Objection: ${target.objection}` : '',
          target.weldAnalogy ? `Analogy (${target.rippleRadius}): ${target.weldAnalogy}` : '',
        ]
          .filter(Boolean)
          .join(' · ');

        const parked: ParkedLaneItem = {
          id: `p-loom-${Date.now()}`,
          name: target.thesis,
          reason: `${prefix}Triaged via bipolar_om.${detail ? ' ' + detail : ''}`,
        };

        return {
          ...prev,
          lanes: {
            ...prev.lanes,
            lane3_parked: [parked, ...prev.lanes.lane3_parked],
          },
          loomQueue: prev.loomQueue.map((l) => (l.id === loomId ? { ...l, status: 'rippled' } : l)),
        };
      });
      showToast('Parked to Lane 3 (0 XP).');
    },
    [touch, showToast]
  );

  const loomSeedStoryVault = useCallback(
    (loomId: string) => {
      touch((prev) => {
        const target = prev.loomQueue.find((l) => l.id === loomId);
        if (!target) return prev;
        const notes = [
          target.objection ? `Adversary objection: ${target.objection}` : '',
          target.weldAnalogy ? `Analogy (${target.rippleRadius}): ${target.weldAnalogy}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const story: StoryVaultItem = {
          id: `st-loom-${Date.now()}`,
          title: target.thesis,
          status: 'seed',
          channel: 'Substack / LinkedIn',
          publish: true,
          notes,
        };

        return {
          ...prev,
          storyVault: [story, ...prev.storyVault],
          loomQueue: prev.loomQueue.map((l) => (l.id === loomId ? { ...l, status: 'rippled' } : l)),
        };
      });
      showToast('Seeded to Story Vault (0 XP).');
    },
    [touch, showToast]
  );

  const loomCompost = useCallback(
    (loomId: string) => {
      touch((prev) => ({
        ...prev,
        loomQueue: prev.loomQueue.map((l) => (l.id === loomId ? { ...l, status: 'composted' } : l)),
      }));
      showToast('Composted safely (0 XP).');
    },
    [touch, showToast]
  );

  const deleteLoomItem = useCallback(
    (loomId: string) => {
      touch((prev) => ({
        ...prev,
        loomQueue: prev.loomQueue.filter((l) => l.id !== loomId),
      }));
    },
    [touch]
  );

  // Guardrails daily check-in
  const toggleGuardrailCheck = useCallback(
    (guardrailName: string) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            checkInDate: todayIsoDate(),
            guardrailCheckIns: {
              ...ls.guardrailCheckIns,
              [guardrailName]: !ls.guardrailCheckIns[guardrailName],
            },
          },
        };
      });
    },
    [touch]
  );

  // Personal Unlocks & Milestones
  const updateMilestone = useCallback(
    (id: string, patch: { progressPct?: number; status?: MilestoneStatus; gate?: string }) => {
      touch((prev) => ({
        ...prev,
        personalUnlocks: {
          ...prev.personalUnlocks,
          milestones: prev.personalUnlocks.milestones.map((m) => {
            if (m.id !== id) return m;
            const nextPct =
              patch.progressPct !== undefined ? Math.max(0, Math.min(100, patch.progressPct)) : m.progressPct;
            let nextStatus = patch.status ?? m.status;
            if (patch.progressPct !== undefined && patch.status === undefined) {
              if (nextPct === 100) nextStatus = 'unlocked';
              else if (nextPct > 0 && m.status === 'locked') nextStatus = 'in_progress';
              else if (nextPct === 0 && m.status === 'unlocked') nextStatus = 'in_progress';
            }
            return { ...m, ...patch, progressPct: nextPct, status: nextStatus };
          }),
        },
      }));
    },
    [touch]
  );

  // Obligations (+50 XP once each)
  const toggleObligation = useCallback(
    (id: string) => {
      let completed = false;
      touch((prev) => ({
        ...prev,
        personalUnlocks: {
          ...prev.personalUnlocks,
          obligationsCleanup: prev.personalUnlocks.obligationsCleanup.map((ob) => {
            if (ob.id !== id) return ob;
            const nextDone = !ob.done;
            if (nextDone) completed = true;
            return { ...ob, done: nextDone };
          }),
        },
      }));
      if (completed) {
        awardXpOnce(`ob:${id}`, 50, 'Obligation', 'hygiene');
      }
    },
    [touch, awardXpOnce]
  );

  const addObligation = useCallback(
    (label: string) => {
      touch((prev) => ({
        ...prev,
        personalUnlocks: {
          ...prev.personalUnlocks,
          obligationsCleanup: [
            ...prev.personalUnlocks.obligationsCleanup,
            { id: `ob-${Date.now()}`, label: label.trim(), done: false },
          ],
        },
      }));
      showToast('Obligation item added.');
    },
    [touch, showToast]
  );

  const deleteObligation = useCallback(
    (id: string) => {
      touch((prev) => ({
        ...prev,
        personalUnlocks: {
          ...prev.personalUnlocks,
          obligationsCleanup: prev.personalUnlocks.obligationsCleanup.filter((ob) => ob.id !== id),
        },
      }));
    },
    [touch]
  );

  // Commissions
  const addCommission = useCallback(
    (entry: Omit<CommissionEntry, 'id'>) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            commissions: [{ ...entry, id: `com-${Date.now()}` }, ...ls.commissions],
          },
        };
      });
      showToast('Commission entry logged.', 'accent');
    },
    [touch, showToast]
  );

  const cycleCommissionStatus = useCallback(
    (id: string) => {
      const order: CommissionEntry['status'][] = ['expected', 'received', 'reconciled'];
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            commissions: ls.commissions.map((c) => {
              if (c.id !== id) return c;
              const next = order[(order.indexOf(c.status) + 1) % order.length];
              return { ...c, status: next };
            }),
          },
        };
      });
    },
    [touch]
  );

  const deleteCommission = useCallback(
    (id: string) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: {
            ...ls,
            commissions: ls.commissions.filter((c) => c.id !== id),
          },
        };
      });
    },
    [touch]
  );

  // Skill Tree (max 1 active personal skill focus per quarter)
  const setActiveSkillBucket = useCallback(
    (bucketName: string) => {
      touch((prev) => {
        const ls = ensureLocalState(prev);
        return {
          ...prev,
          localState: { ...ls, activeSkillBucket: bucketName },
        };
      });
      showToast(`Active Q1 skill focus locked to ${bucketName}.`);
    },
    [touch, showToast]
  );

  const updateSkillBucketFocus = useCallback(
    (bucketName: string, activeQ1: string) => {
      touch((prev) => ({
        ...prev,
        skillTree: {
          ...prev.skillTree,
          buckets: prev.skillTree.buckets.map((b) =>
            b.bucket === bucketName ? { ...b, activeQ1 } : b
          ),
        },
      }));
    },
    [touch]
  );

  const addSkillBacklog = useCallback(
    (bucketName: string, skill: string) => {
      const trimmed = skill.trim();
      if (!trimmed) return;
      touch((prev) => ({
        ...prev,
        skillTree: {
          ...prev.skillTree,
          buckets: prev.skillTree.buckets.map((b) =>
            b.bucket === bucketName ? { ...b, backlog: [...b.backlog, trimmed] } : b
          ),
        },
      }));
    },
    [touch]
  );

  // Story Vault (+200 XP once on reaching published / Shipped)
  const cycleStoryStatus = useCallback(
    (id: string) => {
      const order: StoryStatus[] = ['seed', 'drafting', 'published'];
      let becamePublished = false;
      touch((prev) => ({
        ...prev,
        storyVault: prev.storyVault.map((s) => {
          if (s.id !== id) return s;
          const next = order[(order.indexOf(s.status) + 1) % order.length];
          if (next === 'published') becamePublished = true;
          return { ...s, status: next };
        }),
      }));
      if (becamePublished) {
        const awarded = awardXpOnce(`story:${id}`, 200, 'Story Shipped', 'story');
        if (awarded) showToast('Story shipped (+200 XP).', 'accent');
      }
    },
    [touch, awardXpOnce, showToast]
  );

  const updateStoryNotes = useCallback(
    (id: string, notes: string) => {
      touch((prev) => ({
        ...prev,
        storyVault: prev.storyVault.map((s) => (s.id === id ? { ...s, notes } : s)),
      }));
    },
    [touch]
  );

  const addStoryItem = useCallback(
    (title: string, channel: string) => {
      const item: StoryVaultItem = {
        id: `st-${Date.now()}`,
        title: title.trim(),
        status: 'seed',
        channel: channel.trim() || 'Substack / LinkedIn',
        publish: true,
      };
      touch((prev) => ({
        ...prev,
        storyVault: [item, ...prev.storyVault],
      }));
      showToast('Story seed added to vault.');
    },
    [touch, showToast]
  );

  const deleteStoryItem = useCallback(
    (id: string) => {
      touch((prev) => ({
        ...prev,
        storyVault: prev.storyVault.filter((s) => s.id !== id),
      }));
    },
    [touch]
  );

  // Firewall & Schema Check
  const runFirewallCheck = useCallback((): FirewallCheckResult => {
    const requiredKeys = [
      'meta',
      'closeBeforeYouInvent',
      'lanes',
      'personalUnlocks',
      'skillTree',
      'storyVault',
      'psychoGuardrails',
      'sleepLog',
      'fragments',
      'spores',
      'loomQueue',
    ];
    const obj = state as unknown as Record<string, unknown>;
    const missingKeys = requiredKeys.filter((k) => !(k in obj) || obj[k] === undefined);

    const leakHits: Array<{ term: string; location: string }> = [];
    const scanText = (text: string, location: string) => {
      const lower = text.toLowerCase();
      for (const term of FIREWALL_FORBIDDEN_TERMS) {
        if (lower.includes(term)) {
          leakHits.push({ term, location });
        }
      }
    };

    state.storyVault.forEach((s) => scanText(`${s.title} ${s.notes ?? ''}`, `storyVault:${s.id}`));
    state.fragments.forEach((f) => scanText(`${f.text} ${(f.weldedNotes ?? []).join(' ')}`, `fragments:${f.id}`));
    state.loomQueue.forEach((l) =>
      scanText(`${l.thesis} ${l.objection} ${l.weldAnalogy}`, `loomQueue:${l.id}`)
    );
    state.lanes.lane1_cashflow.items.forEach((i) => scanText(`${i.name} ${i.nextAction}`, `lane1:${i.id}`));
    state.lanes.lane2_build.items.forEach((i) => scanText(`${i.name} ${i.nextAction}`, `lane2:${i.id}`));
    state.lanes.lane3_parked.forEach((i) => scanText(`${i.name} ${i.reason}`, `lane3:${i.id}`));

    return {
      validJsonShape: missingKeys.length === 0,
      missingKeys,
      lane1Ok: state.lanes.lane1_cashflow.items.length <= state.lanes.lane1_cashflow.maxCap,
      lane2Ok: state.lanes.lane2_build.items.length <= state.lanes.lane2_build.maxCap,
      counts: {
        loops: state.closeBeforeYouInvent.length,
        lane1: state.lanes.lane1_cashflow.items.length,
        lane2: state.lanes.lane2_build.items.length,
        parked: state.lanes.lane3_parked.length,
        obligations: state.personalUnlocks.obligationsCleanup.length,
        stories: state.storyVault.length,
        guardrails: state.psychoGuardrails.length,
        fragments: state.fragments.length,
        spores: state.spores.length,
        loomQueue: state.loomQueue.length,
      },
      leakHits,
      checkedAt: `${todayIsoDate()} ${nowTimeHHMM()}`,
    };
  }, [state]);

  // Import / Export / Reset
  const exportJson = useCallback(() => {
    const filename = `om_os_export_${todayIsoDate()}.json`;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'accent');
  }, [state, showToast]);

  const importJsonFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        // Pass current state as fallback so importing a raw om_os_seed_v1.json never clobbers
        // existing fragments, spores, loomQueue, or localState (XP, quests, timeLog, etc.)
        const normalized = normalizeImportedState(parsed, stateRef.current);
        stateRef.current = normalized;
        setState(normalized);
        showToast(`Imported ${file.name}.`, 'accent');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to parse JSON file.';
        showToast(`Import failed: ${msg}`, 'warning');
      }
    },
    [showToast]
  );

  const resetToSeed = useCallback(() => {
    const fresh = createInitialState();
    stateRef.current = fresh;
    setState(fresh);
    setActivePopup(null);
    showToast('Reset to canonical om_os_seed_v1.json.');
  }, [showToast]);

  return {
    state,
    privacyMode,
    setPrivacyMode,
    toast,
    xpPopups,
    xpPulseKey,
    activePopup,
    dismissPopup,
    toggleBipolarQuiet,
    showToast,
    toggleSleepDay,
    toggleTodaySleep,
    updateSleepCutoffTarget,
    toggleDailyQuest,
    addDailyQuest,
    deleteDailyQuest,
    addTimeLog,
    deleteTimeLog,
    toggleLoopStatus,
    logLoopClosed,
    updateLoopMetric,
    addClosingLoop,
    deleteClosingLoop,
    updateLaneItem,
    parkLaneItem,
    commitAddToActiveLane,
    addParkedIdea,
    deleteParkedItem,
    addFragment,
    deleteFragment,
    useCuriosityAsAnalogy,
    sendFragmentToLoom,
    createLoomItem,
    updateLoomItem,
    addSporeRecord,
    loomWeldToFragment,
    loomParkLane3,
    loomSeedStoryVault,
    loomCompost,
    deleteLoomItem,
    toggleGuardrailCheck,
    updateMilestone,
    toggleObligation,
    addObligation,
    deleteObligation,
    addCommission,
    cycleCommissionStatus,
    deleteCommission,
    setActiveSkillBucket,
    updateSkillBucketFocus,
    addSkillBacklog,
    cycleStoryStatus,
    updateStoryNotes,
    addStoryItem,
    deleteStoryItem,
    runFirewallCheck,
    exportJson,
    importJsonFile,
    resetToSeed,
  };
}
