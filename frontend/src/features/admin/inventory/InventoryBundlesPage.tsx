import { useCallback, useEffect, useState } from 'react';
import { deleteBundle, fetchBundles, toUiBundle } from '../../../services/inventoryApi';
import { AddBundleModal } from './components/AddBundleModal';
import { BundleCard } from './components/BundleCard';
import { ReadyBundlesHero } from './components/ReadyBundlesHero';
import { ViewBundleModal } from './components/ViewBundleModal';

type LoadedBundle = ReturnType<typeof toUiBundle>;

/** Inventory - Bundles tab: list of assembled bundles available for deployment + Add/View/Edit/Delete. */
export function InventoryBundlesPage() {
  const [bundles, setBundles] = useState<LoadedBundle[]>([]);
  const [formBundle, setFormBundle] = useState<'add' | LoadedBundle | null>(null);
  const [viewingBundle, setViewingBundle] = useState<LoadedBundle | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBundles = useCallback(async () => {
    try {
      const raw = await fetchBundles();
      setBundles(raw.map(toUiBundle));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch bundles');
    }
  }, []);

  useEffect(() => {
    void loadBundles();
  }, [loadBundles]);

  const totalReady = bundles.reduce((sum, b) => sum + b.count, 0);

  const handleDelete = async (bundleId: number) => {
    setDeletingId(bundleId);
    try {
      await deleteBundle(bundleId);
      setViewingBundle(null);
      await loadBundles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bundle');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col page-canvas">
      <ReadyBundlesHero total={totalReady} onAdd={() => setFormBundle('add')} />
      {error && (
        <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-subtitle font-medium text-red-700">
          {error}
        </div>
      )}
      <h2 className="mt-8 text-card-title leading-tight font-bold text-navy">Available bundles</h2>
      {bundles.length === 0 ? (
        <p className="mt-3 text-subtitle font-medium text-legend-ink/60">
          No bundles available yet. Click &ldquo;Add&rdquo; to assemble relief bundles.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-6 px-1">
          {bundles.map((bundle) => (
            <li key={bundle.id}>
              <BundleCard bundle={bundle} onView={() => setViewingBundle(bundle)} />
            </li>
          ))}
        </ul>
      )}
      {viewingBundle && (
        <ViewBundleModal
          bundle={viewingBundle}
          deleting={deletingId === viewingBundle.backendId}
          onClose={() => setViewingBundle(null)}
          onEdit={() => {
            const target = viewingBundle;
            setViewingBundle(null);
            setFormBundle(target);
          }}
          onDelete={() => void handleDelete(viewingBundle.backendId)}
        />
      )}
      {formBundle && (
        <AddBundleModal
          bundle={formBundle === 'add' ? undefined : formBundle}
          onClose={() => setFormBundle(null)}
          onSaved={() => void loadBundles()}
        />
      )}
    </div>
  );
}
