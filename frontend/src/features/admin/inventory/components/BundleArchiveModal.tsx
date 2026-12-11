import { useState } from 'react';
import { listArchivedBundles, recoverBundle } from '../../../../services/inventoryArchive';
import { ArchiveDialog } from './ArchiveDialog';

interface BundleArchiveModalProps {
  onClose: () => void;
  /** Reload the Bundles list after a recover. */
  onRecovered: () => void;
}

/** Bundle Archive popup (Figma 2370:6099): archived bundle recipes, each with Recover. */
export function BundleArchiveModal({ onClose, onRecovered }: BundleArchiveModalProps) {
  const [entries, setEntries] = useState(listArchivedBundles);

  return (
    <ArchiveDialog
      title="Bundle Archive"
      noun={['bundle', 'bundles']}
      entries={entries}
      onClose={onClose}
      onRecover={async (entry) => {
        await recoverBundle(entry);
        setEntries(listArchivedBundles());
        onRecovered();
      }}
    />
  );
}
