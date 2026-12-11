import { useState } from 'react';
import { listArchivedItems, recoverItem } from '../../../../services/inventoryArchive';
import { ArchiveDialog } from './ArchiveDialog';

interface ItemArchiveModalProps {
  onClose: () => void;
  /** Reload the Items list after a recover. */
  onRecovered: () => void;
}

/** Item Archive popup (Figma 2370:6072): archived inventory items, each with Recover. */
export function ItemArchiveModal({ onClose, onRecovered }: ItemArchiveModalProps) {
  const [entries, setEntries] = useState(listArchivedItems);

  return (
    <ArchiveDialog
      title="Item Archive"
      noun={['item', 'items']}
      entries={entries}
      onClose={onClose}
      onRecover={async (entry) => {
        await recoverItem(entry);
        setEntries(listArchivedItems());
        onRecovered();
      }}
    />
  );
}
