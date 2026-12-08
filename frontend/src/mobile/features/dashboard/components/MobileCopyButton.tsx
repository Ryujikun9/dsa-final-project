import copyOnDark from '../../../../assets/dashboard/copy-light.png';
import copyOnLight from '../../../../assets/dashboard/copy-dark.png';

interface MobileCopyButtonProps {
  label: string;
  /** "dark" on navy rows (white icon), "light" on light rows (navy icon). Same icons as desktop. */
  tone: 'dark' | 'light';
}

/** 48px copy button of a hotline row (Figma Icon button / Copy). */
export function MobileCopyButton({ label, tone }: MobileCopyButtonProps) {
  const handleClick = () => {
    // TODO(unconnected): hotline copy icons have no prototype action yet (should copy the number).
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Copy ${label}`}
      className="flex size-12 shrink-0 cursor-pointer items-center justify-center"
    >
      <img src={tone === 'dark' ? copyOnDark : copyOnLight} alt="" className="size-5 object-contain" />
    </button>
  );
}
