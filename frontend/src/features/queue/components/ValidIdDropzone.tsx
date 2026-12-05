import uploadIcon from '../../../assets/queue/upload-id.svg';

/** Dashed "Click to upload Valid ID" area in the Request popup. */
export function ValidIdDropzone() {
  const handleUpload = () => {
    // TODO(unconnected): Click to upload Valid ID has no action yet (flow doc, screen 37).
  };

  return (
    <button
      type="button"
      onClick={handleUpload}
      className="flex h-37 w-full cursor-pointer flex-col items-center rounded-field border border-dashed border-primary/57 bg-dropzone pt-5"
    >
      <img src={uploadIcon} alt="" className="size-12" />
      <span className="mt-3 text-lg font-bold tracking-wide text-black">Click to upload Valid ID</span>
      <span className="mt-1.5 text-sm text-request-hint">
        Barangay ID, PhilSys, Voter&apos;s ID, or Driver&apos;s License (JPG, PNG, PDF)
      </span>
    </button>
  );
}
