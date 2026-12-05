import copyOnDark from '../assets/dashboard/copy-light.png';
import copyOnLight from '../assets/dashboard/copy-dark.png';

interface CopyButtonProps {
  label: string;
  /** "dark" for navy backgrounds (white icon), "light" for light backgrounds (navy icon). */
  tone: 'dark' | 'light';
}

export function CopyButton({ label, tone }: CopyButtonProps) {
  const handleClick = () => {
    // TODO(unconnected): hotline copy icons have no prototype action yet (should copy the number).
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Copy ${label}`}
      className="flex size-4.75 shrink-0 cursor-pointer items-center justify-center"
    >
      <img src={tone === 'dark' ? copyOnDark : copyOnLight} alt="" className="size-4.75" />
    </button>
  );
}
