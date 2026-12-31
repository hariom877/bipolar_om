export type LoopPriority = 'P0' | 'P1' | 'P2';
export type LoopStatus = 'open' | 'closed';
export type StoryStatus = 'seed' | 'drafting' | 'published';
export type MilestoneStatus = 'locked' | 'in_progress' | 'unlocked';
export type CommissionStatus = 'expected' | 'received' | 'reconciled';
export type AppTab = 'today' | 'arena' | 'loot';

export type TopicKey = 'skybox' | 'fnh' | 'omos' | 'hygiene' | 'story';

export type LoomStatus = 'raw' | 'welded' | 'rippled' | 'composted';
export type LoomLens = 'adversary' | 'spore';
export type RippleRadius = 'tiny' | 'local' | 'venture' | 'essay';

export interface OmOsMeta {
  version: string;
  owner: string;
  quarter: string;
  sleepCutoffTarget: string;
  lastUpdated: string;
}

export interface ClosingLoop {
  id: string;
  title: string;
  venture: string;
  priority: LoopPriority;
  status: LoopStatus;
  metric: string;
  publish: boolean;
  closedAt?: string;
}

export interface ActiveLaneItem {
  id: string;
  name: string;
  status: string;
  writtenShare?: string;
  keyMetric: string;
  nextAction: string;
}

export interface ParkedLaneItem {
  id: string;
  name: string;
  reason: string;
}

export interface LaneGroup<T> {
  maxCap: number;
  items: T[];
}

export interface LanesData {
  lane1_cashflow: LaneGroup<ActiveLaneItem>;
  lane2_build: LaneGroup<ActiveLaneItem>;
  lane3_parked: ParkedLaneItem[];
}

export interface MilestoneItem {
  id: string;
  rank: number;
  name: string;
  status: MilestoneStatus;
  progressPct: number;
  gate: string;
}

export interface ObligationItem {
  id: string;
  label: string;
  done: boolean;
}

export interface CommissionEntry {
  id: string;
  date: string;
  venture: string;
  source: string;
  amount: number;
  currency: 'INR' | 'USD';
  status: CommissionStatus;
  writtenShareConfirmed: boolean;
  note: string;
}

export interface PersonalUnlocksData {
  publish: boolean;
  milestones: MilestoneItem[];
  obligationsCleanup: ObligationItem[];
}

export interface SkillBucket {
  bucket: string;
  activeQ1: string;
  backlog: string[];
}

export interface SkillTreeData {
  activeQuarterRule: string;
  buckets: SkillBucket[];
}

export interface StoryVaultItem {
  id: string;
  title: string;
  status: StoryStatus;
  channel: string;
  publish: boolean;
  notes?: string;
}

export interface PsychoGuardrail {
  name: string;
  baseline: string;
  rule: string;
}

export interface BaselineMetricsDec2026 {
  signedCommercialAgreements: number;
  monthlySalesProgress: string;
  humanOwnedTasks: string;
  aiOwnedTasks: string;
  omOpenBottleneckTasks: number;
  lateNightMessageShare: string;
  peakProductiveHour: string;
  toolFreezeUntil: string;
  sundayScoreboard: string[];
}

export interface SleepLogEntry {
  day: string;
  onTime: boolean;
}

/* Friction Loom Extended Schema */
export interface FragmentItem {
  id: string;
  text: string;
  topic: TopicKey;
  createdAt: string;
  weldedNotes?: string[];
  status: 'raw' | 'welded' | 'archived';
}

export interface SporeItem {
  id: string;
  label: string;
  prompt: string;
  analogy: string;
  rippleRadius: RippleRadius;
  topic: TopicKey;
  createdAt: string;
}

export interface LoomQueueItem {
  id: string;
  thesis: string;
  objection: string;
  weldAnalogy: string;
  rippleRadius: RippleRadius;
  topic: TopicKey;
  uncontracted: boolean;
  status: LoomStatus;
  sourceFragmentId?: string;
  createdAt: string;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  topic: TopicKey;
  done: boolean;
}

export interface TimeLogEntry {
  id: string;
  date: string;
  time: string;
  topic: TopicKey;
  text: string;
}

export interface GamificationState {
  xp: number;
  rewardedIds: string[];
  dailyQuestDate: string;
  dailyQuests: DailyQuestItem[];
  timeLog: TimeLogEntry[];
}

export interface OmOsSeedData {
  meta: OmOsMeta;
  closeBeforeYouInvent: ClosingLoop[];
  lanes: LanesData;
  personalUnlocks: PersonalUnlocksData;
  skillTree: SkillTreeData;
  storyVault: StoryVaultItem[];
  psychoGuardrails: PsychoGuardrail[];
  baselineMetricsDec2026: BaselineMetricsDec2026;
  sleepLog: SleepLogEntry[];
  fragments?: FragmentItem[];
  spores?: SporeItem[];
  loomQueue?: LoomQueueItem[];
}

export interface BipolarInsight {
  id: string;
  pole: 'adversary' | 'curiosity';
  text: string;
  tag: string;
  createdAt: string;
}

export interface OmOsLocalExtensions {
  commissions: CommissionEntry[];
  guardrailCheckIns: Record<string, boolean>;
  activeSkillBucket: string;
  checkInDate: string;
  gamification: GamificationState;
  bipolarQuiet?: boolean;
  lastPopupAt?: number;
}

export interface OmOsState extends OmOsSeedData {
  fragments: FragmentItem[];
  spores: SporeItem[];
  loomQueue: LoomQueueItem[];
  localState?: OmOsLocalExtensions;
}

export interface XpFloatEvent {
  id: string;
  amount: number;
  label: string;
  color: string;
}

export interface FirewallCheckResult {
  validJsonShape: boolean;
  missingKeys: string[];
  lane1Ok: boolean;
  lane2Ok: boolean;
  counts: {
    loops: number;
    lane1: number;
    lane2: number;
    parked: number;
    obligations: number;
    stories: number;
    guardrails: number;
    fragments: number;
    spores: number;
    loomQueue: number;
  };
  leakHits: Array<{ term: string; location: string }>;
  checkedAt: string;
}

export interface TopicMeta {
  key: TopicKey;
  label: string;
  shortLabel: string;
  hex: string;
  bgSoft: string;
  textHex: string;
  borderHex: string;
}

export const TOPIC_MAP: Record<TopicKey, TopicMeta> = {
  skybox: {
    key: 'skybox',
    label: 'Lux Skybox',
    shortLabel: 'SKYBOX',
    hex: '#2563EB',
    bgSoft: 'rgba(37, 99, 235, 0.12)',
    textHex: '#1D4ED8',
    borderHex: '#2563EB',
  },
  fnh: {
    key: 'fnh',
    label: 'Forest & Hills',
    shortLabel: 'F&H',
    hex: '#15803D',
    bgSoft: 'rgba(21, 128, 61, 0.12)',
    textHex: '#15803D',
    borderHex: '#15803D',
  },
  omos: {
    key: 'omos',
    label: 'Om OS / Personal',
    shortLabel: 'OM OS',
    hex: '#EA580C',
    bgSoft: 'rgba(234, 88, 12, 0.12)',
    textHex: '#C2410C',
    borderHex: '#EA580C',
  },
  hygiene: {
    key: 'hygiene',
    label: 'Hygiene / Security',
    shortLabel: 'HYGIENE',
    hex: '#DC2626',
    bgSoft: 'rgba(220, 38, 38, 0.11)',
    textHex: '#B91C1C',
    borderHex: '#DC2626',
  },
  story: {
    key: 'story',
    label: 'Story Vault / Creative',
    shortLabel: 'STORY',
    hex: '#CA8A04',
    bgSoft: 'rgba(202, 138, 4, 0.14)',
    textHex: '#A16207',
    borderHex: '#CA8A04',
  },
};

export const TOPIC_KEYS: TopicKey[] = ['skybox', 'fnh', 'omos', 'hygiene', 'story'];

export function inferTopic(text: string): TopicKey {
  const lower = text.toLowerCase();
  if (lower.includes('skybox') || lower.includes('earthbox') || lower.includes('woodbarnone')) {
    return 'skybox';
  }
  if (lower.includes('forest') || lower.includes('hills') || lower.includes('biharigarh') || lower.includes('f&h')) {
    return 'fnh';
  }
  if (
    lower.includes('hygiene') ||
    lower.includes('password') ||
    lower.includes('replit') ||
    lower.includes('downloads') ||
    lower.includes('security') ||
    lower.includes('no written share') ||
    lower.includes('expired') ||
    lower.includes('duplicate')
  ) {
    return 'hygiene';
  }
  if (
    lower.includes('story') ||
    lower.includes('eight minutes') ||
    lower.includes('manuscript') ||
    lower.includes('essay') ||
    lower.includes('kindle') ||
    lower.includes('carbon blacksmith') ||
    lower.includes('substack')
  ) {
    return 'story';
  }
  return 'omos';
}

export function isNoWrittenShareFlagged(text?: string): boolean {
  if (!text) return false;
  const upper = text.toUpperCase();
  return (
    upper.includes('NO WRITTEN SHARE') ||
    upper.includes('DO NOT OVER-INVEST') ||
    upper.includes('UNSIGNED')
  );
}

export function isConditionalFlagged(text?: string): boolean {
  if (!text) return false;
  return text.toUpperCase().includes('CONDITIONAL');
}

export function computeLevelInfo(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  pct: number;
} {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));
  let needed = 300;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 300 + (level - 1) * 100;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function getIstTimeParts(now: Date = new Date()): { hour: number; minute: number; formatted: string } {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minStr = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const hour = Number(hourStr) % 24;
  const minute = Number(minStr);
  return {
    hour,
    minute,
    formatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

export function isPastSleepCutoffIst(now: Date = new Date(), cutoff: string = '00:30'): boolean {
  const { hour, minute } = getIstTimeParts(now);
  const currentMins = hour * 60 + minute;
  const match = /^(\d{2}):(\d{2})$/.exec(cutoff);
  const cutoffHour = match ? Number(match[1]) : 0;
  const cutoffMin = match ? Number(match[2]) : 30;
  const cutoffMins = cutoffHour * 60 + cutoffMin;

  // Late-night guardrail window: cutoff (e.g. 00:30) through 04:59 IST
  if (cutoffMins < 300) {
    return currentMins >= cutoffMins && currentMins < 300;
  }
  return currentMins >= cutoffMins || currentMins < 300;
}

/**
 * Masks exact INR/USD amounts, ratios, and contract figures inside bipolar_om when PRIVACY is ON.
 */
export function maskPrivateNumbers(text: string, privacyMode: boolean): string {
  if (!privacyMode) return text;
  return text
    .replace(/(₹|INR\s?|US\$|\$|USD\s?)\s*[\d,]+(\.\d+)?\s*(L|Cr|K|M|B)?/gi, '[PRIVATE]')
    .replace(/\b\d+\s*\/\s*\d+\s*(monthly\s+sales|sales|signed)/gi, '[PRIVATE]')
    .replace(/\b\d+\s+(signed\s+commercial|contracts?\s+signed)/gi, '[PRIVATE] $1');
}
