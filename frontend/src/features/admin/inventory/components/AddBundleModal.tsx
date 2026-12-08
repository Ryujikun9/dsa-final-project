import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { BUNDLE_CATALOG, INVENTORY_ITEMS, NEW_BUNDLE_DRAFT, type InventoryItem } from '../../../../data/admin/inventory';
import { BundleContentRow } from './BundleContentRow';
import { CatalogItemCard } from './CatalogItemCard';
import { FieldBox } from './FieldBox';
import { FormField } from './FormField';
import { QuantityStepper } from './QuantityStepper';

interface AddBundleModalProps {
  onClose: () => void;
}

const TITLE_ID = 'add-bundle-title';

const CATALOG = BUNDLE_CATALOG.flatMap((entry) => {
  const item = INVENTORY_ITEMS.find((candidate) => candidate.id === entry.itemId);
  return item ? [{ ...entry, item }] : [];
}) satisfies { item: InventoryItem }[];

/** Add bundle popup over the Bundles tab (Figma 895:19199). Static: nothing is saved. */
export function AddBundleModal({ onClose }: AddBundleModalProps) {
  const contents = CATALOG.filter((entry) => entry.checked);
  const handleSubmit = () => {
    // TODO(unconnected): no backend; Add bundle only closes the popup.
    onClose();
  };

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted>
      <div className="relative flex h-197.5 w-302.5 rounded-form bg-white pt-10 pr-9 pb-13.25 pl-8.75">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />

        <section className="flex w-160 flex-col">
          <p className="text-base leading-tight font-bold text-legend-ink/57">BUNDLE RECORDS</p>
          <h2 id={TITLE_ID} className="text-form-title leading-tight font-bold text-legend-ink">
            Add bundle
          </h2>
          <div className="mt-5 flex flex-col gap-3.5">
            <FormField label="Bundle name">
              <FieldBox value={NEW_BUNDLE_DRAFT.name} select strong />
            </FormField>
            <FormField label="Description">
              <FieldBox value={NEW_BUNDLE_DRAFT.description} select strong />
            </FormField>
            <div className="grid grid-cols-2 gap-x-8">
              <FormField label="Bundle quantity">
                <QuantityStepper value={NEW_BUNDLE_DRAFT.quantity} />
              </FormField>
              <FormField label="Status">
                <FieldBox value={NEW_BUNDLE_DRAFT.status} select />
              </FormField>
            </div>
          </div>

          <h3 className="mt-7.5 text-xl leading-tight font-bold text-navy">Bundle contents</h3>
          <p className="mt-1 text-sm text-catalog-ink">Checked items are included. Quantities are per bundle.</p>
          <ul className="mt-3.5 flex flex-col gap-2">
            {contents.map((entry) => (
              <BundleContentRow key={entry.itemId} name={entry.item.name} perBundle={entry.perBundle} unit={entry.item.unit} />
            ))}
          </ul>

          <p className="mt-auto text-caption text-hint-ink">Choose a bundle template; use − / + to set the batch size.</p>
          <div className="mt-7.5 flex gap-3.75">
            <Button variant="plain" size="form" className="min-w-0 flex-1 basis-0" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="navy" size="form" className="min-w-0 flex-1 basis-0" onClick={handleSubmit}>
              Add bundle
            </Button>
          </div>
        </section>

        <div className="mx-8.5 w-px self-stretch bg-catalog-border" />

        <section className="flex w-107.5 flex-col">
          <p className="text-xs leading-tight font-bold text-catalog-ink">INVENTORY</p>
          <h2 className="mt-1 text-headline leading-tight font-bold text-navy">Item catalog</h2>
          <p className="mt-2 text-sm text-catalog-ink">Select multiple items. Set quantities per bundle.</p>
          <ul className="mt-5 flex flex-col gap-3">
            {CATALOG.map((entry) => (
              <li key={entry.itemId}>
                <CatalogItemCard item={entry.item} perBundle={entry.perBundle} checked={entry.checked} />
              </li>
            ))}
          </ul>
          <p className="mt-6.5 text-xs text-catalog-ink">Batch size × item quantity must fit available stock.</p>
        </section>
      </div>
    </Modal>
  );
}
