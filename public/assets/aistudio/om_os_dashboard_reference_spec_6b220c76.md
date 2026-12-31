# Om OS Dashboard — Reference Architecture & Data Spec (v1.0)

## 1. Purpose & Boundary
**Om OS** is Hariom Mishra's (Om) personal 5-year strategy, capital compounding, skill tree, and public authority command center.
- **Strictly IN Scope:** Lane 1/2/3 venture triage, high-leverage "Close Before You Invent" loops, personal commission & obligations ledger, Cashflow-Gated Unlock Ladder, 4-Bucket Skill Tree, Sleep/Energy anchor, Behavioral Guardrails, and Public Story Vault (`publish: true`).
- **Strictly OUT of Scope:** Daily team task assignments, intern rosters, Slack approvals, and granular CRM tables (those stay inside `Luxsugero-hq` and Notion `Luxsugero OS`).

---

## 2. Information Architecture (4 Core Views)

| View | Privacy Tag | Primary Purpose | Key Interactive Mechanics |
| :--- | :--- | :--- | :--- |
| **1. Command Center** | `MIXED` | Daily focus filter & anti-sprawl control | Close-Before-You-Invent queue, hard-capped Lane 1 (max 3) / Lane 2 (max 2) / Lane 3 (Parked) board, Sleep Cutoff check-in, Guardrail check |
| **2. Personal Unlocks & Ledger** | `PRIVATE (publish: false)` | Make Om a first-class stakeholder | Milestone Ladder progress bars, Commission inflow tracker, Obligations cleanup checklist, 4-Bucket Skill Tree (1 active personal skill/quarter) |
| **3. Story Vault** | `PUBLIC (publish: true)` | Cure Ghost Architect Syndrome | Verified origin stories & operating theses pipeline (`Seed` -> `Drafting` -> `Shipped`) + 1-click Markdown export |
| **4. Parked Vault & Timeline** | `MIXED` | Capture ideas safely without sprawl | 10-second "Park Idea" form, searchable Lane 3 R&D archive, and 2018–2026 builder timeline |

---

## 3. Hard Guardrails Built Into the UI
1. **Lane 1 Hard Cap (Max 3):** UI prevents adding a 4th active cashflow engine to Lane 1 without first moving an existing card to Lane 3 or marking it complete.
2. **Close-Before-You-Invent Gate:** Clicking "+ Add New R&D / Venture" defaults directly to **Lane 3 (Parked Vault)** and displays a subtle reminder of how many open Lane 1 closing loops remain unclosed.
3. **One-Click Privacy Blur:** Header toggle immediately blurs all INR/USD financial numbers, obligations, and private notes so Om can demo or screenshot the OS safely.
4. **Sleep Cutoff Anchor:** Prominent daily toggle (`Target: Before 12:30 AM`) with a 7-day consistency strip to break the 3:30–5:00 AM grind cycle.
5. **Zero Vendor Lock-In:** Full state serializes to a single `om_os_seed_v1.json` file (Import / Export JSON right from the top bar).

---

## 4. Canonical JSON Schema (`om_os_seed_v1.json`)

```json
{
  "meta": {
    "version": "1.0",
    "owner": "Hariom Mishra (Om)",
    "quarter": "Q1 2027",
    "sleepCutoffTarget": "00:30",
    "lastUpdated": "2026-12-31"
  },
  "closeBeforeYouInvent": [
    {
      "id": "loop-01",
      "title": "Clear 50 waiting Skybox / Luxsugero Gmail RFQs",
      "venture": "Lux Skybox",
      "priority": "P0",
      "status": "open",
      "metric": "0 / 50 replied",
      "publish": false
    },
    {
      "id": "loop-02",
      "title": "Activate Braj Murliwala broker & VIP conversion (6-mo exclusive)",
      "venture": "Braj Murliwala",
      "priority": "P0",
      "status": "open",
      "metric": "100 flats + 4 shops mandate",
      "publish": false
    },
    {
      "id": "loop-03",
      "title": "Reconcile Forest & Hills retainer collection & price copy",
      "venture": "Forest & Hills",
      "priority": "P1",
      "status": "open",
      "metric": "Retainer follow-up",
      "publish": false
    },
    {
      "id": "loop-04",
      "title": "Urgent Hygiene: Save Replit personal projects before Jan 15, 2027 & remove plaintext password Doc",
      "venture": "Om OS Hygiene",
      "priority": "P0",
      "status": "open",
      "metric": "Deadline: Jan 15, 2027",
      "publish": false
    }
  ],
  "lanes": {
    "lane1_cashflow": {
      "maxCap": 3,
      "items": [
        {
          "id": "v-skybox",
          "name": "Lux Skybox / Earthbox",
          "status": "Active Closing",
          "keyMetric": "7 models from US$19,500 | 50 waiting RFQs",
          "nextAction": "Reply to top international & bulk domestic inquiries; lock DGU glass vendor"
        },
        {
          "id": "v-murliwala",
          "name": "Braj Murliwala (Barsana)",
          "status": "Exclusive Window Active",
          "keyMetric": "6-mo exclusive (Nov 2026 - May 2027) | Murli AI",
          "nextAction": "Launch broker outreach & VIP senior-living conversions"
        },
        {
          "id": "v-fnh",
          "name": "Forest & Hills (Biharigarh)",
          "status": "Active Ops",
          "keyMetric": "26-parcel farmhouse society | Retainer + per-gaz split",
          "nextAction": "Collect pending retainer & run weekend safari visits"
        }
      ]
    },
    "lane2_build": {
      "maxCap": 2,
      "items": [
        {
          "id": "b-omos",
          "name": "Om OS v1.0 & Public Story Vault",
          "status": "Locking v1.0",
          "keyMetric": "6 core Markdown files + 1 public essay/month",
          "nextAction": "Lock v1.0 via Master Filter Pass & publish Story #1"
        },
        {
          "id": "b-hq",
          "name": "Luxsugero-hq Delegation Maintenance",
          "status": "Delegated",
          "keyMetric": "Proof-gated team execution",
          "nextAction": "Audit weekly via Notion/HQ without slipping into manual micromanagement"
        }
      ]
    },
    "lane3_parked": [
      { "id": "p-sayjo", "name": "Sayjo / Lux Sayjo (Quick-Luxury)", "reason": "Zero live tech/merchants; 40-source research preserved safely" },
      { "id": "p-mopa", "name": "Mopa 500-Acre Estate (Goa)", "reason": "Absorption-constrained underwriting dossier; no capital lock" },
      { "id": "p-thano", "name": "Dehradun / Thano 80-Bigha JV", "reason": "Pending regulatory/Dhaara 80 & capital maturity" },
      { "id": "p-reconnect", "name": "Reconnect Smart Living / Panasonic", "reason": "Gated on legal clearance" },
      { "id": "p-stays", "name": "Luxsugero Stays Expansion", "reason": "Low solo leverage; keep reset/maintenance only" },
      { "id": "p-hobby", "name": "Kindle 4 Mod / Carbon Blacksmith", "reason": "Personal hobby & essay fuel only" }
    ]
  },
  "personalUnlocks": {
    "publish": false,
    "milestones": [
      { "id": "m1", "rank": 1, "name": "Private Personal Space", "status": "in_progress", "progressPct": 20, "gate": "Funded via Q1 commissions after priority obligations" },
      { "id": "m2", "rank": 2, "name": "Driving & Full Mobility", "status": "locked", "progressPct": 0, "gate": "Unlocks right after Milestone 1 stability" },
      { "id": "m3", "rank": 3, "name": "Bottleneck-Proven Gear & Tooling", "status": "locked", "progressPct": 0, "gate": "Only purchase when tied to active revenue bottleneck" }
    ],
    "obligationsCleanup": [
      { "id": "ob-1", "label": "Audit & clear high-friction short-term dues / Kraya balance", "done": false },
      { "id": "ob-2", "label": "Renew or close expiring ProDigiSign DSC", "done": false },
      { "id": "ob-3", "label": "Replace default Google Sheet budget template with live monthly ledger", "done": false }
    ]
  },
  "skillTree": {
    "activeQuarterRule": "Max 1 active personal skill focus per quarter",
    "buckets": [
      { "bucket": "Physical", "activeQ1": "Sleep cutoff before 12:30 AM + baseline strength", "backlog": ["Mobility", "Endurance"] },
      { "bucket": "Mental", "activeQ1": "Reels-free focus firewall + weekly deep reading", "backlog": ["Long-form essay craft"] },
      { "bucket": "Technical", "activeQ1": "Om OS v1.0 + agent orchestration via live builds", "backlog": ["Local n8n automation"] },
      { "bucket": "Experiential", "activeQ1": "Prep for Private Space & Driving unlocks", "backlog": ["Driving license", "FL Studio sessions"] }
    ]
  },
  "storyVault": [
    { "id": "st-1", "title": "The 150-Hour Moroccan Build Overlooking 1450 Lodi Tombs", "status": "seed", "channel": "Substack / LinkedIn", "publish": true },
    { "id": "st-2", "title": "How I Built India's 1st 2D Home on Impulse in Jaipur", "status": "seed", "channel": "LinkedIn / X", "publish": true },
    { "id": "st-3", "title": "Urban Camping at 500 Feet Inside a Noida Skyscraper", "status": "seed", "channel": "Substack / X", "publish": true },
    { "id": "st-4", "title": "Selling 'Ti'Teas' in Khan Market & LSR Tarang", "status": "seed", "channel": "LinkedIn / X", "publish": true },
    { "id": "st-5", "title": "Three Rebuilds From Zero (2021 -> 2024 -> 2026)", "status": "seed", "channel": "Substack Flagship", "publish": true }
  ],
  "psychoGuardrails": [
    { "name": "Finish-Line Leakage", "rule": "Close 1 open Lane 1 revenue loop before starting any new R&D sprint." },
    { "name": "Caretaker Paradox", "rule": "Audit Om's personal ledger & sleep cutoff every Sunday before company metrics." },
    { "name": "Control-Delegation Trap", "rule": "Enforce binary Definition-of-Done proof gates instead of re-doing team tasks at 4 AM." },
    { "name": "Ghost Architect Syndrome", "rule": "Publish at least 1 public story/month under Hariom Mishra (Om)." }
  ],
  "sleepLog": [
    { "day": "Mon", "onTime": false },
    { "day": "Tue", "onTime": false },
    { "day": "Wed", "onTime": false },
    { "day": "Thu", "onTime": false },
    { "day": "Fri", "onTime": false },
    { "day": "Sat", "onTime": false },
    { "day": "Sun", "onTime": false }
  ]
}
```
