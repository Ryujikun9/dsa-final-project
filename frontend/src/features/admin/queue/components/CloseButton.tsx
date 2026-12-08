/** Grey "Close" button of the Household Details and documents popups (Figma 1884:9519). */
export function PopupCloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9.75 w-22.5 cursor-pointer items-center justify-center rounded-lg border border-aq-close-border bg-aq-close text-lg text-aq-close-ink transition hover:bg-aq-menu-hover"
    >
      Close
    </button>
  );
}
