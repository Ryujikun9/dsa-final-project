import verifiedIcon from '../../../../assets/admin/queue/verified.svg';
import type { UploadedDocument } from '../../../../data/admin/queue';

/**
 * Uploaded ID with its name, "Verified" and file size.
 * small: the 250px card in Household Details (Figma 1879:9470). large: the 296px card in the documents popup (1887:11248).
 */
export function DocumentCard({ document, size }: { document: UploadedDocument; size: 'small' | 'large' }) {
  if (size === 'small') {
    return (
      <figure className="relative h-43 w-62.5 overflow-hidden rounded-xl border border-aq-doc-border">
        <img src={document.image} alt={document.name} className="absolute inset-0 size-full object-cover" />
        <figcaption className="absolute inset-x-0 bottom-0 h-13.5 rounded-b-xl border-t border-aq-caption-border bg-white">
          <span className="absolute top-2.25 left-3.5 text-caption text-black">{document.name}</span>
          <span className="absolute top-6.75 left-4 flex items-center gap-0.75 text-2xs leading-none text-aq-verified">
            <img src={verifiedIcon} alt="" className="size-3" />
            Verified
          </span>
          <span className="absolute top-7.5 right-1.5 text-aq-tiny text-aq-file-size">{document.size}</span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className="w-74">
      <img src={document.image} alt={document.name} className="block h-53.5 w-74 rounded-t-xl border border-b-0 border-aq-doc-border object-cover" />
      <figcaption className="relative -mt-1 h-13.5 rounded-b-xl border border-aq-caption-border bg-white">
        <span className="absolute top-2 left-4.75 text-caption text-black">{document.name}</span>
        <span className="absolute top-6.5 left-5.5 flex items-center gap-1 text-2xs leading-none text-aq-verified">
          <img src={verifiedIcon} alt="" className="h-3.5 w-3.25" />
          Verified
        </span>
        <span className="absolute top-7.5 right-1.5 text-aq-tiny text-aq-file-size">{document.size}</span>
      </figcaption>
    </figure>
  );
}
