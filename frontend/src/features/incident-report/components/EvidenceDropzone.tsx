import { useRef, useState, type DragEvent } from 'react';
import { useRef, useState, type DragEvent } from 'react';
import uploadIcon from '../../../assets/incident-report/upload.png';

const MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.mp4', '.mov'];

interface EvidenceDropzoneProps {
  files: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Interactive "Take Photo, Record Video, or Upload" area on step 03.4. */
export function EvidenceDropzone({ files, onAddFiles, onRemoveFile }: EvidenceDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const validateAndAdd = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      const lower = file.name.toLowerCase();
      const hasValidExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
      if (!hasValidExt) {
        setFileError(`Unsupported file "${file.name}". Allowed: JPG, PNG, MP4, MOV.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setFileError(`"${file.name}" exceeds the 50MB limit.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length > 0) {
      setFileError(null);
      onAddFiles(valid);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    validateAndAdd(event.dataTransfer.files);
  };

const MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.mp4', '.mov'];

interface EvidenceDropzoneProps {
  files: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Interactive "Take Photo, Record Video, or Upload" area on step 03.4. */
export function EvidenceDropzone({ files, onAddFiles, onRemoveFile }: EvidenceDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const validateAndAdd = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      const lower = file.name.toLowerCase();
      const hasValidExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
      if (!hasValidExt) {
        setFileError(`Unsupported file "${file.name}". Allowed: JPG, PNG, MP4, MOV.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setFileError(`"${file.name}" exceeds the 50MB limit.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length > 0) {
      setFileError(null);
      onAddFiles(valid);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    validateAndAdd(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex h-evidence-h cursor-pointer flex-col items-center justify-center rounded-slide border-2 border-dashed transition ${
          dragging ? 'border-primary bg-primary/5' : 'border-outline bg-white hover:border-primary/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.mp4,.mov,image/jpeg,image/png,video/mp4,video/quicktime"
          className="hidden"
          onChange={(event) => {
            validateAndAdd(event.target.files);
            event.target.value = '';
          }}
        />
        <img src={uploadIcon} alt="" className="size-13.5" />
        <span className="mt-4 text-label font-bold text-navy">Take Photo, Record Video, or Upload</span>
        <span className="mt-1.5 text-caption text-placeholder">
          Supports JPG, PNG, MP4, MOV (Max 50MB) • Helps dispatch verify faster
        </span>
      </div>

      {fileError && (
        <p role="alert" className="text-sm font-semibold text-exit">
          {fileError}
        </p>
      )}

      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center gap-2 rounded-pill border border-outline bg-white px-3.5 py-1.5 text-sm font-semibold text-navy shadow-chip-sm"
            >
              <span className="max-w-52 truncate">{file.name}</span>
              <span className="text-xs text-placeholder">({formatBytes(file.size)})</span>
              <button
                type="button"
                onClick={() => onRemoveFile(idx)}
                className="cursor-pointer font-bold text-exit hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
