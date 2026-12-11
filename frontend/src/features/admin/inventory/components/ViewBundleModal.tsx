import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import type { toUiBundle } from '../../../../services/inventoryApi';

type LoadedBundle = ReturnType<typeof toUiBundle>;

interface ViewBundleModalProps {
  bundle: LoadedBundle;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}

const TITLE_ID = 'view-bundle-title';

/** Read-only detail popup showing a bundle's available count, recipe, remaining capacity and bottleneck. */
export function ViewBundleModal({ bundle, onClose, onEdit, onDelete, deleting }: ViewBundleModalProps) {
  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted contained>
      <div className="relative flex w-177.5 flex-col rounded-form bg-white px-8.75 pt-11.5 pb-10">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />
        <p className="text-body leading-tight font-bold text-legend-ink/57">BUNDLE DETAILS · {bundle.bundleCode}</p>
        <h2 id={TITLE_ID} className="text-legend-ink font-heading text-display">
          {bundle.name}
        </h2>
        {bundle.description && <p className="mt-2 text-subtitle text-catalog-ink">{bundle.description}</p>}

        <div className="mt-5 grid grid-cols-2 gap-4 rounded-info border border-catalog-border bg-field-fill p-4">
          <div>
            <p className="text-caption font-bold text-legend-ink/60">AVAILABLE BUNDLES</p>
            <p className="mt-1 type-kpi-value text-navy">{bundle.count} bundles</p>
          </div>
          <div>
            <p className="text-caption font-bold text-legend-ink/60">STOCK CAN STILL MAKE</p>
            <p className="mt-1 type-kpi-value text-navy">{bundle.maxProducibleKits} more</p>
            {bundle.bottleneckItemName && (
              <p className="text-caption font-medium text-attention-ink">Limiting item: {bundle.bottleneckItemName}</p>
            )}
          </div>
        </div>

        <h3 className="mt-6 text-card-title font-bold text-navy">Recipe Contents</h3>
        <ul className="mt-3 flex max-h-64 flex-col gap-2 overflow-y-auto pr-1">
          {bundle.recipeItems.length === 0 ? (
            <li className="text-subtitle text-hint-ink">No recipe items configured.</li>
          ) : (
            bundle.recipeItems.map((ri) => (
              <li
                key={ri.id}
                className="flex items-center justify-between rounded-field border border-catalog-border bg-field-fill px-4 py-2.5"
              >
                <div>
                  <p className="text-subtitle font-bold text-navy">{ri.item?.name ?? 'Item'}</p>
                  <p className="text-caption text-catalog-ink">{ri.item?.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-subtitle font-bold text-navy">
                    {ri.quantityRequired} {ri.item?.unit ?? 'pcs'} / bundle
                  </p>
                  <p className="text-caption text-catalog-ink">
                    In stock: {ri.item?.quantity ?? 0} {ri.item?.unit ?? 'pcs'}
                  </p>
                </div>
              </li>
            ))
          )}
        </ul>

        <div className="mt-8 flex gap-3.5">
          <Button
            variant="plain"
            size="form"
            className="w-48 border border-red-300 text-red-700 hover:bg-red-50"
            onClick={onDelete}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
          <Button variant="navy" size="form" className="flex-1" onClick={onEdit}>
            Edit bundle
          </Button>
        </div>
      </div>
    </Modal>
  );
}
