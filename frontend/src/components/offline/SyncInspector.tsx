/**
 * Compatibility wrapper for the legacy Dashboard entry point.
 * The main App passes sync props directly; Dashboard only controls visibility.
 */
import React, { useEffect, useState } from 'react';
import { SyncState } from '../../types/egp';
import { syncService } from '../../services/syncService';
import { SyncInspectorModal } from '../SyncInspectorModal';

interface SyncInspectorProps {
  isOpen: boolean;
  onClose: () => void;
}

const emptySyncState: SyncState = {
  is_online: true,
  is_simulated_offline: false,
  is_syncing: false,
  last_synced_at: null,
  server_version: '',
  local_version: '',
  pending_count: 0,
  total_synced_count: 0,
  conflict_count: 0,
  checksum_verified: false,
  server_hash: '',
  local_hash: '',
  conflict_strategy: 'server_wins'
};

export const SyncInspector: React.FC<SyncInspectorProps> = ({ isOpen, onClose }) => {
  const [syncState, setSyncState] = useState<SyncState>(emptySyncState);

  useEffect(() => syncService.subscribe(setSyncState), []);

  return (
    <SyncInspectorModal
      isOpen={isOpen}
      onClose={onClose}
      syncState={syncState}
      onForceSync={() => { void syncService.syncNow(); }}
      onToggleSimulatedOffline={() => syncService.setSimulatedOffline(!syncState.is_simulated_offline)}
    />
  );
};

