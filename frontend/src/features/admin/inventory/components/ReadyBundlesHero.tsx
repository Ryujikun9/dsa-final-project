import addIcon from '../../../../assets/admin/inventory/add-navy.svg';

interface ReadyBundlesHeroProps {
  total: number;
  /** Opens the Add bundle popup. */
  onAdd: () => void;
}

/** Navy summary card at the top of the Bundles tab with the ready-bundle total and Add. */
export function ReadyBundlesHero({ total, onAdd }: ReadyBundlesHeroProps) {
  return (
    <section className="relative flex h-59.25 flex-col rounded-info bg-navy pt-6.5 pl-11.5 text-white shadow-control">
      <p className="text-body leading-tight text-white/50">PRE - PACKED RESPONSE KITS</p>
      <h1 className="mt-2.5 text-card-title leading-tight font-bold">READY BUNDLES</h1>
      <p className="mt-1 text-bundle-total leading-none font-bold">{total}</p>
      <p className="mt-4 text-input leading-tight text-white/50">bundles available for deployment</p>
      <button
        type="button"
        onClick={onAdd}
        className="absolute top-8.75 right-10 flex h-10.5 w-30.25 cursor-pointer items-center gap-4.5 rounded-card bg-white pl-4.5 type-button text-navy hover:brightness-95"
      >
        <img src={addIcon} alt="" className="h-4.5 w-4.25" />
        Add
      </button>
    </section>
  );
}
