import type { OmOsSeedData } from '../types/omOs';

/**
 * Single source of truth hydrated verbatim from om_os_seed_v1_d986deb8.json
 */
export const OM_OS_SEED_V1: OmOsSeedData = {
  meta: {
    version: '1.0',
    owner: 'Hariom Mishra (Om)',
    quarter: 'Q1 2027',
    sleepCutoffTarget: '00:30',
    lastUpdated: '2026-12-31',
  },
  closeBeforeYouInvent: [
    {
      id: 'loop-01',
      title: 'Skybox / Earthbox: lock written unit commission & close active pipeline before making new decks',
      venture: 'Lux Skybox / Earthbox',
      priority: 'P0',
      status: 'open',
      metric: '0 / 5 monthly sales (Dec 30 baseline)',
      publish: false,
    },
    {
      id: 'loop-02',
      title: "Forest & Hills: confirm Phase 2 status (Jan 2 notice check) & lock Om's payout in writing",
      venture: 'Forest & Hills',
      priority: 'P0',
      status: 'open',
      metric: 'Reconciliation + Jan 2 decision',
      publish: false,
    },
    {
      id: 'loop-03',
      title: 'Pune Airbnbs: wrap up Baner 2BHK closure & verify Belmondo final handover settlement',
      venture: 'Pune Airbnbs',
      priority: 'P1',
      status: 'open',
      metric: 'Transitioning to final closure',
      publish: false,
    },
    {
      id: 'loop-04',
      title: 'Personal Hygiene: export Replit projects (before Jan 15, 2027), clean Downloads & delete Drive passwords Doc',
      venture: 'Om OS Hygiene',
      priority: 'P0',
      status: 'open',
      metric: 'Deadline: Jan 15, 2027',
      publish: false,
    },
  ],
  lanes: {
    lane1_cashflow: {
      maxCap: 3,
      items: [
        {
          id: 'v-skybox',
          name: 'Lux Skybox / Earthbox',
          status: 'Active Closing',
          writtenShare: 'Internal sheet only — formalize in writing',
          keyMetric: 'Cashflow Lever #1 | Company ops in handoff brief',
          nextAction: 'Confirm written unit commission and focus strictly on near-term cash closures',
        },
        {
          id: 'v-fnh',
          name: 'Forest & Hills (Biharigarh)',
          status: 'Active — Share Check',
          writtenShare: 'Draft line only (Phase 2 unsigned)',
          keyMetric: 'Cashflow Lever #2 | Jan 2 notice window',
          nextAction: 'Confirm Phase 2 signature/notice and tie Om payout to reconciled collections',
        },
      ],
    },
    lane2_build: {
      maxCap: 2,
      items: [
        {
          id: 'b-omos',
          name: 'Om OS v1.0 & Public Story Vault',
          status: 'Locked v1.0',
          writtenShare: '100% Om (Personal IP)',
          keyMetric: '6 core files + OM_MASTER_CONTEXT + 1 essay/month',
          nextAction: "Publish Story #1 ('148 of 157' or spatial-build flagship)",
        },
        {
          id: 'b-hq',
          name: 'Luxsugero-hq (Maintain Only)',
          status: 'Maintenance — Freeze New Builds',
          writtenShare: 'NO WRITTEN SHARE — DO NOT OVER-INVEST',
          keyMetric: 'Tool freeze until 28 Feb 2027 | IP unstated',
          nextAction: 'No feature sprawl or template spinout until IP ownership is agreed in writing',
        },
      ],
    },
    lane3_parked: [
      {
        id: 'p-murliwala',
        name: 'Braj Murliwala (Barsana)',
        reason: "CONDITIONAL — NO WRITTEN SHARE — DO NOT OVER-INVEST. Enters Lane 1 only if signed with Om's share & entity in writing.",
      },
      {
        id: 'p-siwal',
        name: 'Siwal, Mathura (320 Acres)',
        reason: 'NO WRITTEN SHARE — DO NOT OVER-INVEST. Legal draft only; fee/role absent.',
      },
      {
        id: 'p-mopa',
        name: 'Mopa 500-Acre Estate (Goa)',
        reason: 'NO WRITTEN SHARE — DO NOT OVER-INVEST. Research dossier preserved; assumptions unverified.',
      },
      {
        id: 'p-ev',
        name: 'EV Charging (Bhutani Site)',
        reason: 'NO WRITTEN SHARE — DO NOT OVER-INVEST. No fee or role stated.',
      },
      {
        id: 'p-sayjo',
        name: 'Sayjo / Lux Sayjo & D2Q',
        reason: 'NO WRITTEN SHARE — DO NOT OVER-INVEST. Role/equity unknown; research preserved safely.',
      },
      {
        id: 'p-thano',
        name: 'Thano 92-Bigha Land R&D',
        reason: 'No written share; R&D only. Quarantine flawed 80-bigha sheet.',
      },
      {
        id: 'p-reconnect',
        name: 'Reconnect Smart Living / Panasonic (800-Acre)',
        reason: 'Gated on legal clearance.',
      },
      {
        id: 'p-stays',
        name: 'Luxsugero Stays Expansion',
        reason: 'Low solo leverage; pause/reset handled inside company HQ.',
      },
      {
        id: 'p-woodbarnone-archive',
        name: 'WoodbarnOne / D2Q / 500-Bigha / 800-Acre / Aranya Threads',
        reason: 'NO WRITTEN SHARE — DO NOT OVER-INVEST. Neo 1 (Nov 23) confirms WoodbarnOne standardization with Skybox; keep strictly archived/parked unless tied to a signed Lane 1 sale.',
      },
      {
        id: 'p-aiops-offer',
        name: "Woodbarn 'Deployed Engineer' AI Ops / HQ Template",
        reason: 'Draft offer only; requires written HQ IP ownership & Lane 1 closure first.',
      },
      {
        id: 'p-eight-min',
        name: "'Eight Minutes' Manuscript (Dec 2026)",
        reason: '100% Om creative IP (~4,038 words). Rewrite chapters 1-7 outside Lane 1 hours.',
      },
      {
        id: 'p-glass-vision',
        name: 'Glass Vision (Meta Ray-Ban + Claude)',
        reason: '100% Om prototype paused on API credits; move out of ephemeral chat folder.',
      },
      {
        id: 'p-hobby',
        name: 'Kindle 4 Mod / Carbon Blacksmith',
        reason: 'Personal hobby & essay fuel only.',
      },
    ],
  },
  personalUnlocks: {
    publish: false,
    milestones: [
      {
        id: 'm1',
        rank: 1,
        name: 'Private Personal Space',
        status: 'in_progress',
        progressPct: 20,
        gate: 'Funded via Q1 commissions & written fees after priority obligations',
      },
      {
        id: 'm2',
        rank: 2,
        name: 'Driving & Physical Autonomy',
        status: 'locked',
        progressPct: 0,
        gate: 'Unlocks right after Milestone 1 stability (check existing driving license photo in Google Photos: confirm if car fluency only is needed)',
      },
      {
        id: 'm3',
        rank: 3,
        name: 'Bottleneck-Proven Gear & Tooling',
        status: 'locked',
        progressPct: 0,
        gate: 'Only purchase when tied to an active revenue or output bottleneck',
      },
    ],
    obligationsCleanup: [
      {
        id: 'ob-1',
        label: 'Replace default Google Sheet budget template (untouched Jul 2026 default) with live monthly personal ledger',
        done: false,
      },
      {
        id: 'ob-2',
        label: 'Audit & clear high-friction short-term dues / Kraya balance',
        done: false,
      },
      {
        id: 'ob-3',
        label: 'Renew or close expiring ProDigiSign DSC',
        done: false,
      },
      {
        id: 'ob-4',
        label: 'Finalize Baner 2BHK Airbnb closure & verify Belmondo settlement',
        done: false,
      },
      {
        id: 'ob-5',
        label: 'Export Replit personal projects before Jan 15, 2027',
        done: false,
      },
      {
        id: 'ob-6',
        label: "Move logins out of Drive 'Luxsugero Login Details' into password manager & delete Doc",
        done: false,
      },
      {
        id: 'ob-7',
        label: 'Clean Downloads folder (2025 backup codes, ID MOUs, Google key file) & purge 2020 bulk contact ZIPs from Drive',
        done: false,
      },
      {
        id: 'ob-8',
        label: 'Delete 5 blank duplicate copies of Property_Income_Tracker_Q2_2026 & 3 duplicate Luxugero-Management-Agreement copies',
        done: false,
      },
      {
        id: 'ob-9',
        label: "Rename critical 'Untitled document' files in Drive (Skybox spec, Dehradun 12-parcel, AI Sandbox, Airbnb Appeal, Carbon Blacksmith, Retail AI)",
        done: false,
      },
      {
        id: 'ob-10',
        label: "Check GoDaddy expired domains (confirm KEEPSYINDIA.COM & others aren't needed)",
        done: false,
      },
      {
        id: 'ob-11',
        label: "Switch public/shared 'Lux Sayjo Strategy and Market Analysis' NotebookLM (40 sources) to PRIVATE",
        done: false,
      },
    ],
  },
  skillTree: {
    activeQuarterRule: 'Max 1 active personal skill focus per quarter',
    buckets: [
      {
        bucket: 'Physical',
        activeQ1: 'Sleep cutoff before 12:30 AM IST + baseline strength training',
        backlog: ['Mobility', 'Endurance'],
      },
      {
        bucket: 'Mental',
        activeQ1: 'Reels-free focus firewall + weekly deep reading cadence',
        backlog: ["'Eight Minutes' rewrite", 'Long-form essay craft'],
      },
      {
        bucket: 'Technical',
        activeQ1: 'Om OS v1.0 + clean permanent local file hygiene',
        backlog: ['Advanced agent orchestration', 'Optional n8n'],
      },
      {
        bucket: 'Experiential',
        activeQ1: 'Prep for Private Space & Driving unlocks',
        backlog: ['Driving license', 'FL Studio sessions', 'Solo travel'],
      },
    ],
  },
  storyVault: [
    {
      id: 'st-1',
      title: '148 of 157: Why Deploying 30 AI Agents Still Left Humans Doing the Work',
      status: 'seed',
      channel: 'Substack Flagship / LinkedIn',
      publish: true,
    },
    {
      id: 'st-2',
      title: 'Eight Minutes: Distilling an 80-Year Life (Dec 2026 Manuscript)',
      status: 'drafting',
      channel: 'Book / Substack Essay',
      publish: true,
    },
    {
      id: 'st-3',
      title: 'Maybe That Boy Just Wanted a Taste of the Sun (Keep Prose — Refusing Half-Measures)',
      status: 'seed',
      channel: 'Substack / Voice Essay',
      publish: true,
    },
    {
      id: 'st-4',
      title: 'The 150-Hour Moroccan Build Overlooking 1450 Lodi Tombs (Sakri Gumti)',
      status: 'seed',
      channel: 'Substack / LinkedIn',
      publish: true,
    },
    {
      id: 'st-5',
      title: "How I Built India's 1st 2D Home on Impulse in Jaipur",
      status: 'seed',
      channel: 'LinkedIn / X',
      publish: true,
    },
    {
      id: 'st-6',
      title: 'Urban Camping at 500 Feet Inside a Noida Skyscraper (Supernova)',
      status: 'seed',
      channel: 'Substack / X',
      publish: true,
    },
    {
      id: 'st-7',
      title: 'The Matsya Kingdom Haveli: 710 BCE Heirlooms & a Palanquin Bed (C-Scheme, Jaipur)',
      status: 'seed',
      channel: 'LinkedIn / Substack',
      publish: true,
    },
    {
      id: 'st-8',
      title: 'The Carpenters: Rebuilding Boutique Stays & Hosted Experiences After a Breakup',
      status: 'seed',
      channel: 'Substack / LinkedIn',
      publish: true,
    },
    {
      id: 'st-9',
      title: "Selling 'Ti'Teas' in Khan Market & LSR Tarang'23",
      status: 'seed',
      channel: 'LinkedIn / X',
      publish: true,
    },
    {
      id: 'st-10',
      title: 'The 10-Day Neem Karoli Solo Walk (4 AM Arrival, Zero Plan)',
      status: 'seed',
      channel: 'Substack',
      publish: true,
    },
    {
      id: 'st-11',
      title: "Monday Blues: Anti-Conformist Carousels ('Burn the Script, Start Ugly')",
      status: 'seed',
      channel: 'Instagram / X / LinkedIn',
      publish: true,
    },
    {
      id: 'st-12',
      title: 'Carbon Blacksmith: Turning Delhi AQI Into a Climate-Crypto Thought Experiment',
      status: 'seed',
      channel: 'Substack / Reel Script',
      publish: true,
    },
    {
      id: 'st-13',
      title: 'Three Rebuilds From Zero (2021 -> 2024 -> 2026)',
      status: 'seed',
      channel: 'Substack Flagship',
      publish: true,
    },
    {
      id: 'st-14',
      title: 'No Invisible AI / Done Needs a Link / One Fact, One Place / Ex-Works or Nothing',
      status: 'seed',
      channel: 'X / LinkedIn Thread Series',
      publish: true,
    },
  ],
  psychoGuardrails: [
    {
      name: 'Finish-Line Leakage (Document = Progress)',
      baseline: 'Only 1 signed commercial contract vs heavy Dec 14-19 drafting; 0/5 monthly sales (Dec 30)',
      rule: 'Money Before Making: contact who can pay, sign, or say no before opening AI for new drafting. No v2 without a buyer.',
    },
    {
      name: 'Caretaker Paradox (Missing Written Shares)',
      baseline: 'No written share across Murliwala, Siwal, Mopa, EV, Sayjo & HQ IP; ~1-in-5 midnight-4 AM messages',
      rule: 'First-Call Rule: role, fee/share & decision date in one written line before session 2. Sunday audit personal ledger & sleep first.',
    },
    {
      name: 'Control-Delegation Trap (Bottleneck Gravity)',
      baseline: '148/157 tasks human-owned (vs 2 AI); 11 open bottleneck tasks on Om (Dec 30)',
      rule: 'Enforce binary Definition-of-Done proof gates (output + link + live/seen). Do not silently redo delegated work at 4 AM.',
    },
    {
      name: 'Ghost Architect Syndrome',
      baseline: 'Remarkable builds shipped behind company brands; 0 essays published under Om',
      rule: 'Ship at least 1 publish:true piece/month under Hariom Mishra (Om). Claims need direct proof links.',
    },
    {
      name: 'Electric in the Room, Leaky After the Room (Neo 1 Pattern)',
      baseline: 'High-altitude live calls (100-yr leases, wellness IPs, CVM costing) outpace written share capture & lead follow-up',
      rule: "Within 2 hours of any high-altitude call, write a 3-line lock note (Decision · Om's written share/role · Next dated action) or park in Lane 3.",
    },
    {
      name: 'Empty or Overflowing (Refusal of Half-Measures)',
      baseline: "April 2025 Keep prose: 'I would rather freeze than be barely-warm'; fuels 150-hr sprints & burnout when unfocused",
      rule: 'Harness intensity through structured subtraction: Lane 1 capped at 2-3 + hard <12:30 AM sleep cutoff.',
    },
  ],
  baselineMetricsDec2026: {
    signedCommercialAgreements: 1,
    monthlySalesProgress: '0 / 5',
    humanOwnedTasks: '148 / 157',
    aiOwnedTasks: '2 / 157',
    omOpenBottleneckTasks: 11,
    lateNightMessageShare: '~20% (midnight-4:00 AM IST)',
    peakProductiveHour: '16:00-17:00 IST',
    toolFreezeUntil: '2027-02-28',
    sundayScoreboard: ['Money received', 'Contracts signed', 'People contacted', 'Open loops closed'],
  },
  sleepLog: [
    { day: 'Mon', onTime: false },
    { day: 'Tue', onTime: false },
    { day: 'Wed', onTime: false },
    { day: 'Thu', onTime: false },
    { day: 'Fri', onTime: false },
    { day: 'Sat', onTime: false },
    { day: 'Sun', onTime: false },
  ],
};

export const DEFAULT_DAILY_QUESTS = [
  {
    id: 'dq-skybox-comm',
    title: 'Confirm written unit commission on Skybox active pipeline',
    topic: 'skybox' as const,
    done: false,
  },
  {
    id: 'dq-fnh-check',
    title: 'Check Forest & Hills Phase 2 status & payout line',
    topic: 'fnh' as const,
    done: false,
  },
  {
    id: 'dq-hygiene-export',
    title: 'Export Replit personal projects (due Jan 15) & clear Drive logins',
    topic: 'hygiene' as const,
    done: false,
  },
  {
    id: 'dq-story-draft',
    title: 'Draft 150 words toward Story #1 under Om',
    topic: 'story' as const,
    done: false,
  },
  {
    id: 'dq-sleep-cutoff',
    title: 'Shut down screens before 00:30 IST cutoff',
    topic: 'omos' as const,
    done: false,
  },
];

