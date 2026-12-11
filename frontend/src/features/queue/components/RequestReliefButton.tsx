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
      className="flex h-control w-full cursor-pointer items-center justify-center gap-3 rounded-request bg-success type-button text-white transition hover:bg-success-deep"
    >
      <img src={plusIcon} alt="" className="size-6" />
      Request Relief Goods
    </button>
  );
}
