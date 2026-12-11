import { useCallback, useEffect, useState } from 'react';
import type { BackendInventoryItem } from '../../../../services/inventoryApi';
import { listArchivedItems, recoverItem, type ArchivedEntry } from '../../../../services/inventoryArchive';
import { ArchiveDialog } from './ArchiveDialog';

interface ItemArchiveModalProps {
  onClose: () => void;
  /** Reload the Items list after a recover. */
  onRecovered: () => void;
}

/** Item Archive popup (Figma 2370:6072): items archived on the server, each with Recover. */
export function ItemArchiveModal({ onClose, onRecovered }: ItemArchiveModalProps) {
  const [entries, setEntries] = useState<ArchivedEntry<BackendInventoryItem>[]>([]);

  const load = useCallback(async () => {
    setEntries(await listArchivedItems());
  }, []);

  useEffect(() => {
    void load().catch(() => setEntries([]));
  }, [load]);

  return (
    <ArchiveDialog
      title="Item Archive"
      noun={['item', 'items']}
      entries={entries}
      onClose={onClose}
      onRecover={async (entry) => {
        await recoverItem(entry);
        await load();
        onRecovered();
      }}
    />
  );
}
