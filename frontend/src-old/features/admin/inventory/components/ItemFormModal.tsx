import { Button } from '../../../../components/Button';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { ITEM_CATEGORY_CHIPS, ITEM_STATUS_LABEL, NEW_ITEM_DRAFT, type InventoryItem } from '../../../../data/admin/inventory';
import { FieldBox } from './FieldBox';
import { FormField } from './FormField';

interface ItemFormModalProps {
  /** The row being edited; omit for "Add new item". */
  item?: InventoryItem;
  onClose: () => void;
}

const TITLE_ID = 'item-form-title';

/** Add new item / Edit item popup over the Items tab (Figma 895:17618, 895:17649). Static: nothing is saved. */
export function ItemFormModal({ item, onClose }: ItemFormModalProps) {
  const values = item
    ? { ...item, quantity: String(item.quantity) }
    : NEW_ITEM_DRAFT;
  const categoryLabel = ITEM_CATEGORY_CHIPS.find((chip) => chip.key === values.category)?.label ?? values.category;

  const handleSubmit = () => {
    // TODO(unconnected): no backend; Add item / Save Changes only close the popup.
    onClose();
  };

  return (
    <Modal onClose={onClose} labelledBy={TITLE_ID} tinted>
      <div className="relative flex w-177.5 flex-col rounded-form bg-white px-8.75 pt-11.5 pb-18.75">
        <ExitTab onExit={onClose} className="absolute top-16 left-full" />
        <p className="text-base leading-tight font-bold text-legend-ink/57">INVENTORY RECORDS</p>
        <h2 id={TITLE_ID} className="text-form-title leading-tight font-bold text-legend-ink">
          {item ? 'Edit item' : 'Add new item'}
        </h2>

        <div className="mt-3">
          <FormField label="Item name">
            <FieldBox value={values.name} placeholder="Enter item name" />
          </FormField>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-7.5 gap-y-8.5">
          <FormField label="SKU code">
            <FieldBox value={values.sku} />
          </FormField>
          <FormField label="Category">
            <FieldBox value={categoryLabel} select />
          </FormField>
          <FormField label="Stock quantity">
            <FieldBox value={values.quantity} />
          </FormField>
          <FormField label="Unit">
            <FieldBox value={values.unit} />
          </FormField>
          <FormField label="Expiration date">
            <FieldBox value={values.expiration} placeholder="e.g. 28 Feb 2026" />
          </FormField>
          <FormField label="Status">
            <FieldBox value={ITEM_STATUS_LABEL[values.status]} select />
          </FormField>
        </div>

        <div className="mt-13.5 flex gap-3.5">
          <Button variant="plain" size="form" className="min-w-0 flex-1 basis-0" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="navy" size="form" className="min-w-0 flex-1 basis-0" onClick={handleSubmit}>
            {item ? 'Save Changes' : 'Add item'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
