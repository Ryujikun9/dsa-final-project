import { useId, useRef } from 'react';
import uploadIcon from '../../../assets/queue/upload-id.svg';
import { VALID_ID_ACCEPT, VALID_ID_MAX_MB } from '../requestForm';
import { RequiredMark } from './RequiredMark';

interface ValidIdDropzoneProps {
  file: File | null;
  onFile: (file: File | null) => void;
  /** Shown under the box in red. */
  error?: string;
}

/** "Upload proof of Valid ID" dashed box in the Request popup (Figma 1562:5041), 25% larger. Opens the file picker. */
export function ValidIdDropzone({ file, onFile, error }: ValidIdDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  return (
    <div className="flex flex-col">
      <span className="ml-0.5 text-lg leading-6 text-black">
        Upload proof of Valid ID
        <RequiredMark />
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={VALID_ID_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          onFile(event.target.files?.[0] ?? null);
          // Let the same file be chosen again after a fix.
          event.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 flex h-40 w-full cursor-pointer flex-col items-center rounded-search border border-dashed bg-dropzone pt-6.5 ${
          error ? 'border-danger' : 'border-primary/57'
        }`}
      >
        <img src={uploadIcon} alt="" className="size-12.25" />
        <span className="mt-2.5 max-w-full truncate px-6 text-lg font-bold tracking-wide text-black">
          {file ? file.name : 'Click to upload Valid ID'}
        </span>
        <span className="mt-1 text-xs text-request-hint">
          {file
            ? 'Click to choose a different file'
            : `Barangay ID, PhilSys, Voter's ID, or Driver's License (JPG, PNG, PDF up to ${VALID_ID_MAX_MB} MB)`}
        </span>
      </button>
      {error && (
        <span id={errorId} className="mt-1.5 ml-0.5 text-sm text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
