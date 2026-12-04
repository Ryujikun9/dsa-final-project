import uploadIcon from '../../../assets/incident-report/upload.png';

/** Dashed "Take Photo, Record Video, or Upload" area on step 03.4 (static for now). */
export function EvidenceDropzone() {
  return (
    <div className="flex h-evidence-h flex-col items-center justify-center rounded-slide border-2 border-dashed border-outline bg-white">
      <img src={uploadIcon} alt="" className="size-13.5" />
      <span className="mt-4 text-label font-bold text-navy">Take Photo, Record Video, or Upload</span>
      <span className="mt-1.5 text-caption text-placeholder">
        Supports JPG, PNG, MP4, MOV (Max 50MB) • Helps dispatch verify faster
      </span>
    </div>
  );
}
