/** Close (X) icon from the Figma Sidebar Navigation header (1710:15337): two crossed bars. */
export function CloseIcon() {
  return (
    <span aria-hidden className="relative block size-6">
      <span className="absolute top-1/2 left-1/2 h-[3.7px] w-[31px] -translate-1/2 rotate-45 rounded-[5px] bg-panel-grey" />
      <span className="absolute top-1/2 left-1/2 h-[3.7px] w-[31px] -translate-1/2 -rotate-45 rounded-[5px] bg-panel-grey" />
    </span>
  );
}
