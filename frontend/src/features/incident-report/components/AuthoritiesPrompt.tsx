import { YesNoToggle } from './YesNoToggle';

interface AuthoritiesPromptProps {
  notified: boolean;
  onChange?: (notified: boolean) => void;
}

/** "Authorities Notified (Police / 911 / BFP)" box with its YES / NO switch (Figma 2066:18336). */
export function AuthoritiesPrompt({ notified, onChange }: AuthoritiesPromptProps) {
  return (
    <div className="flex h-18 items-center rounded-slide border border-review-label bg-card pr-4.5 pl-5.75">
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-[13px] leading-normal font-bold tracking-[0.04em] text-navy">
          Authorities Notified (Police / 911 / BFP)
        </h3>
        <p className="text-xs leading-normal text-placeholder">Have you already contacted an emergency authority or rescue team?</p>
      </div>
      <span className="ml-auto">
        <YesNoToggle value={notified} onChange={onChange} />
      </span>
    </div>
  );
}
