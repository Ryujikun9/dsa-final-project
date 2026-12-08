import uploadIcon from '../../../assets/queue/upload-id.svg';
import { RequiredMark } from './RequiredMark';

/** "Upload proof of Valid ID" dashed box in the Request popup (Figma 1562:5041), 25% larger. */
export function ValidIdDropzone() {
  const handleUpload = () => {
    // TODO(unconnected): Click to upload Valid ID has no action yet (flow doc, screen 37).
  };

  return (
    <div className="flex flex-col">
      <span className="ml-0.5 text-lg leading-6 text-black">
        Upload proof of Valid ID
        <RequiredMark />
      </span>
      <button
        type="button"
        onClick={handleUpload}
        className="mt-2 flex h-40 w-full cursor-pointer flex-col items-center rounded-search border border-dashed border-primary/57 bg-dropzone pt-6.5"
      >
        <img src={uploadIcon} alt="" className="size-12.25" />
        <span className="mt-2.5 text-lg font-bold tracking-wide text-black">Click to upload Valid ID</span>
        <span className="mt-1 text-xs text-request-hint">
          Barangay ID, PhilSys, Voter&apos;s ID, or Driver&apos;s License (JPG, PNG, PDF)
        </span>
      </button>
    </div>
  );
}
