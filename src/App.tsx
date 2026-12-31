/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useOmOsStore } from './hooks/useOmOsStore';
import { TopCommandBar } from './components/TopCommandBar';
import { TodayView } from './components/TodayView';
import { ArenaView } from './components/ArenaView';
import { LootView } from './components/LootView';
import { BipolarOmWidget } from './components/BipolarOmWidget';
import { XpFloaters } from './components/TopicPrimitives';
import {
  FirewallAuditModal,
  HardCapModal,
  PromoteShareModal,
  QuickParkModal,
  ResetConfirmModal,
} from './components/GuardrailModals';
import type {
  ActiveLaneItem,
  AppTab,
  FirewallCheckResult,
  ParkedLaneItem,
} from './types/omOs';
import { isConditionalFlagged, isNoWrittenShareFlagged } from './types/omOs';

export default function App() {
  const store = useOmOsStore();
  const { state, privacyMode, toast, xpPopups, xpPulseKey } = store;

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [quickParkOpen, setQuickParkOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [firewallResult, setFirewallResult] = useState<FirewallCheckResult | null>(null);

  const [bipolarOpen, setBipolarOpen] = useState(false);
  const [bipolarPole, setBipolarPole] = useState<'adversary' | 'curiosity'>('adversary');

  const [hardCapModal, setHardCapModal] = useState<{
    open: boolean;
    laneKey: 'lane1_cashflow' | 'lane2_build';
    attemptedItemName?: string;
  }>({ open: false, laneKey: 'lane1_cashflow' });

  const [shareGate, setShareGate] = useState<{
    open: boolean;
    item: ParkedLaneItem | null;
    targetLane: 'lane1_cashflow' | 'lane2_build';
  }>({ open: false, item: null, targetLane: 'lane1_cashflow' });

  const openLoopsCount = state.closeBeforeYouInvent.filter((l) => l.status === 'open').length;
  const lane1 = state.lanes.lane1_cashflow;
  const lane2 = state.lanes.lane2_build;
  const xp = state.localState?.gamification.xp ?? 0;

  const handleRequestAddToLane = (laneKey: 'lane1_cashflow' | 'lane2_build') => {
    const target = state.lanes[laneKey];
    if (target.items.length >= target.maxCap) {
      setHardCapModal({ open: true, laneKey });
      return;
    }
    setQuickParkOpen(true);
  };

  const handleAttemptActiveLaneAdd = (
    laneKey: 'lane1_cashflow' | 'lane2_build',
    item: ActiveLaneItem
  ) => {
    const target = state.lanes[laneKey];
    if (target.items.length >= target.maxCap) {
      setHardCapModal({
        open: true,
        laneKey,
        attemptedItemName: item.name,
      });
      return;
    }
    store.commitAddToActiveLane(laneKey, item);
  };

  const handleRequestPromoteLane2ToLane1 = (item: ActiveLaneItem) => {
    if (lane1.items.length >= lane1.maxCap) {
      setHardCapModal({
        open: true,
        laneKey: 'lane1_cashflow',
        attemptedItemName: item.name,
      });
      return;
    }
    store.commitAddToActiveLane('lane1_cashflow', item, undefined, 'lane2_build');
  };

  const handlePromoteFromParked = (
    item: ParkedLaneItem,
    targetLane: 'lane1_cashflow' | 'lane2_build'
  ) => {
    const lane = state.lanes[targetLane];
    if (lane.items.length >= lane.maxCap) {
      setHardCapModal({
        open: true,
        laneKey: targetLane,
        attemptedItemName: item.name,
      });
      return;
    }

    if (
      targetLane === 'lane1_cashflow' &&
      (isNoWrittenShareFlagged(item.reason) || isConditionalFlagged(item.reason))
    ) {
      setShareGate({ open: true, item, targetLane });
      return;
    }

    const activeItem: ActiveLaneItem = {
      id: item.id.replace(/^p-/, 'v-'),
      name: item.name,
      status: targetLane === 'lane1_cashflow' ? 'Active Closing' : 'Active Build',
      writtenShare: isNoWrittenShareFlagged(item.reason)
        ? 'NO WRITTEN SHARE — DO NOT OVER-INVEST'
        : item.reason.includes('100% Om')
        ? '100% Om (Personal IP)'
        : 'Confirm written share line',
      keyMetric: 'Promoted from Parked Vault',
      nextAction: item.reason,
    };
    store.commitAddToActiveLane(targetLane, activeItem, item.id);
  };

  const handleConfirmShareGate = (writtenShareLine: string) => {
    if (!shareGate.item) return;
    const item = shareGate.item;
    const activeItem: ActiveLaneItem = {
      id: item.id.replace(/^p-/, 'v-'),
      name: item.name,
      status: shareGate.targetLane === 'lane1_cashflow' ? 'Active — Share Check' : 'Active Build',
      writtenShare: writtenShareLine,
      keyMetric: 'Promoted from Parked Vault',
      nextAction: item.reason,
    };
    store.commitAddToActiveLane(shareGate.targetLane, activeItem, item.id);
    setShareGate({ open: false, item: null, targetLane: 'lane1_cashflow' });
  };

  const handleOpenBipolarDrawer = (pole: 'adversary' | 'curiosity' = 'adversary') => {
    setBipolarPole(pole);
    setBipolarOpen(true);
  };

  return (
    <div className="te-chassis relative flex min-h-screen flex-col text-[#1E1F21]">
      {/* Subtle Industrial Registration Crosshairs */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden select-none font-mono text-[13px] font-light text-[#1E1F21]/18 lg:block"
        aria-hidden="true"
      >
        <span className="absolute left-3 top-2">+</span>
        <span className="absolute left-1/2 top-1.5 -translate-x-1/2">+</span>
        <span className="absolute right-3 top-2">+</span>
        <span className="absolute left-3 top-1/2 -translate-y-1/2">+</span>
        <span className="absolute right-3 top-1/2 -translate-y-1/2">+</span>
        <span className="absolute bottom-2 left-3">+</span>
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2">+</span>
        <span className="absolute bottom-2 right-3">+</span>
      </div>

      <TopCommandBar
        meta={state.meta}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        xp={xp}
        xpPulseKey={xpPulseKey}
        sleepLog={state.sleepLog}
        privacyMode={privacyMode}
        onTogglePrivacy={() => store.setPrivacyMode((p) => !p)}
        onToggleTodaySleep={store.toggleTodaySleep}
        onToggleSleepDay={store.toggleSleepDay}
        onUpdateSleepTarget={store.updateSleepCutoffTarget}
        onExportJson={store.exportJson}
        onImportJson={store.importJsonFile}
        onRunFirewallCheck={() => setFirewallResult(store.runFirewallCheck())}
        onRequestReset={() => setResetOpen(true)}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 pb-20 sm:px-5 sm:py-5 sm:pb-20">
        {activeTab === 'today' && (
          <TodayView
            state={state}
            privacyMode={privacyMode}
            onNavigate={setActiveTab}
            onToggleDailyQuest={store.toggleDailyQuest}
            onAddDailyQuest={store.addDailyQuest}
            onDeleteDailyQuest={store.deleteDailyQuest}
            onAddTimeLog={store.addTimeLog}
            onDeleteTimeLog={store.deleteTimeLog}
            onAddFragment={store.addFragment}
            onClaimBossQuest={store.logLoopClosed}
            onReopenBossQuest={store.toggleLoopStatus}
            onToggleGuardrailCheck={store.toggleGuardrailCheck}
            onOpenBipolarDrawer={handleOpenBipolarDrawer}
          />
        )}

        {activeTab === 'arena' && (
          <ArenaView
            state={state}
            privacyMode={privacyMode}
            onUpdateLaneItem={store.updateLaneItem}
            onParkLaneItem={store.parkLaneItem}
            onRequestAddToLane={handleRequestAddToLane}
            onRequestPromoteToLane1={handleRequestPromoteLane2ToLane1}
            onPromoteFromParked={handlePromoteFromParked}
            onDeleteParked={store.deleteParkedItem}
            onOpenQuickPark={() => setQuickParkOpen(true)}
          />
        )}

        {activeTab === 'loot' && (
          <LootView
            state={state}
            privacyMode={privacyMode}
            onUpdateMilestone={store.updateMilestone}
            onAddCommission={store.addCommission}
            onCycleCommissionStatus={store.cycleCommissionStatus}
            onDeleteCommission={store.deleteCommission}
            onToggleObligation={store.toggleObligation}
            onAddObligation={store.addObligation}
            onDeleteObligation={store.deleteObligation}
            onSetActiveSkillBucket={store.setActiveSkillBucket}
            onUpdateSkillBucketFocus={store.updateSkillBucketFocus}
            onAddSkillBacklog={store.addSkillBacklog}
            onCycleStoryStatus={store.cycleStoryStatus}
            onUpdateStoryNotes={store.updateStoryNotes}
            onAddStory={store.addStoryItem}
            onDeleteStory={store.deleteStoryItem}
            onNotify={store.showToast}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-[#C5C4BF] bg-[#E3E2DD]/80 py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 font-mono text-[10px] font-medium text-[#66676B] sm:px-5">
          <span>
            {state.meta.owner} · LOCAL-FIRST · {state.meta.quarter}
          </span>
          <span>
            SEED: om_os_seed_v1.json · UPDATED {state.meta.lastUpdated}
          </span>
        </div>
      </footer>

      {/* Silent Floating XP Popups */}
      <XpFloaters events={xpPopups} />

      {/* Docked bottom-right bipolar_om live pill + dual-pole drawer */}
      <BipolarOmWidget
        state={state}
        privacyMode={privacyMode}
        isOpen={bipolarOpen}
        activePole={bipolarPole}
        onOpenChange={setBipolarOpen}
        onPoleChange={setBipolarPole}
        activePopup={store.activePopup}
        onDismissPopup={store.dismissPopup}
        onToggleQuiet={store.toggleBipolarQuiet}
        onSendFragmentToLoom={store.sendFragmentToLoom}
        onCreateLoom={store.createLoomItem}
        onUpdateLoom={store.updateLoomItem}
        onWeldToFragment={store.loomWeldToFragment}
        onParkLane3={store.loomParkLane3}
        onSeedStoryVault={store.loomSeedStoryVault}
        onCompost={store.loomCompost}
        onDeleteLoom={store.deleteLoomItem}
        onUseCuriosityAsAnalogy={store.useCuriosityAsAnalogy}
      />

      {/* Modals */}
      <HardCapModal
        open={hardCapModal.open}
        laneKey={hardCapModal.laneKey}
        maxCap={state.lanes[hardCapModal.laneKey].maxCap}
        currentItems={state.lanes[hardCapModal.laneKey].items}
        attemptedItemName={hardCapModal.attemptedItemName}
        onParkExisting={(itemId) => {
          store.parkLaneItem(hardCapModal.laneKey, itemId);
          setHardCapModal((prev) => ({ ...prev, open: false }));
        }}
        onClose={() => setHardCapModal((prev) => ({ ...prev, open: false }))}
      />

      <QuickParkModal
        open={quickParkOpen}
        openLoopsCount={openLoopsCount}
        lane1Count={lane1.items.length}
        lane1Cap={lane1.maxCap}
        lane2Count={lane2.items.length}
        lane2Cap={lane2.maxCap}
        onPark={store.addParkedIdea}
        onAttemptActiveLane={handleAttemptActiveLaneAdd}
        onClose={() => setQuickParkOpen(false)}
      />

      <PromoteShareModal
        open={shareGate.open}
        item={shareGate.item}
        targetLane={shareGate.targetLane}
        onConfirm={handleConfirmShareGate}
        onCancel={() => setShareGate({ open: false, item: null, targetLane: 'lane1_cashflow' })}
      />

      <FirewallAuditModal
        result={firewallResult}
        onClose={() => setFirewallResult(null)}
      />

      <ResetConfirmModal
        open={resetOpen}
        onConfirm={store.resetToSeed}
        onCancel={() => setResetOpen(false)}
      />

      {/* Anodized Hardware Toast (bottom-left so it never overlaps bipolar_om pill) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 left-4 z-50 rounded-[6px] border px-3.5 py-2 font-mono text-[11px] font-semibold shadow-[0_6px_18px_rgba(20,20,22,0.16)] ${
            toast.tone === 'warning'
              ? 'border-[#DC2626]/50 bg-[#FEE2E2] text-[#991B1B]'
              : toast.tone === 'accent'
              ? 'border-[#141517] bg-[#1E1F22] text-[#F4F3EF]'
              : 'border-[#BDBCB7] bg-[#FAFAF8] text-[#1E1F21]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
