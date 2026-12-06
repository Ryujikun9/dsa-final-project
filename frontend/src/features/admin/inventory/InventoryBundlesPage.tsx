import { useCallback, useEffect, useState } from 'react';
import { assembleBundle, deleteBundle, fetchBundles, toUiBundle } from '../../../services/inventoryApi';
import { AddBundleModal } from './components/AddBundleModal';
import { BundleCard } from './components/BundleCard';
import { ReadyBundlesHero } from './components/ReadyBundlesHero';
import { ViewBundleModal } from './components/ViewBundleModal';

type LoadedBundle = ReturnType<typeof toUiBundle>;

/** Inventory - Bundles tab: live pre-packed response kits + Greedy Bottleneck + View/Edit/Delete. */
export function InventoryBundlesPage() {
  const [bundles, setBundles] = useState<LoadedBundle[]>([]);
  const [formBundle, setFormBundle] = useState<'add' | LoadedBundle | null>(null);
  const [viewingBundle, setViewingBundle] = useState<LoadedBundle | null>(null);
  const [assemblingId, setAssemblingId] = useState<number | null>(null);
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

  const handleAssemble = async (bundleId: number, count: number) => {
    setAssemblingId(bundleId);
    try {
      await assembleBundle(bundleId, count);
      await loadBundles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assemble bundle');
    } finally {
      setAssemblingId(null);
    }
  };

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
    <div className="flex flex-col px-19.5 pt-12.5 pb-8">
      <ReadyBundlesHero total={totalReady} onAdd={() => setFormBundle('add')} />
      {error && (
        <div className="mt-4 rounded-info border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {error}
        </div>
      )}
      {bundles.length === 0 ? (
        <p className="mt-8 text-sm font-medium text-legend-ink/60">
          No bundles created yet. Click &ldquo;Add&rdquo; to create a relief kit recipe.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-6 px-1">
          {bundles.map((bundle) => (
            <li key={bundle.id}>
              <BundleCard
                bundle={bundle}
                assembling={assemblingId === bundle.backendId}
                onAssemble={(count) => void handleAssemble(bundle.backendId, count)}
                onView={() => setViewingBundle(bundle)}
              />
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
