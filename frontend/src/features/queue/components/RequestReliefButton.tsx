import plusIcon from '../../../assets/queue/plus.svg';

interface RequestReliefButtonProps {
  onClick: () => void;
}

/** Green "+ Request Relief Goods" button under the queue list. Darkens on hover (Figma 895:5092). */
export function RequestReliefButton({ onClick }: RequestReliefButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-18.5 w-full cursor-pointer items-center justify-center gap-4 rounded-request bg-success text-request text-white transition hover:bg-success-deep"
    >
      <img src={plusIcon} alt="" className="size-9.5" />
      Request Relief Goods
    </button>
  );
}
