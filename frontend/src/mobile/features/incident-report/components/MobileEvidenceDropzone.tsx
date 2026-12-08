import uploadIcon from '../../../../assets/incident-report/upload.png';

/** Dashed "Take Photo, Record Video, or Upload" area on step 03.4 (static, like desktop). */
export function MobileEvidenceDropzone() {
  return (
    <div className="flex h-mobile-evidence flex-col items-center justify-center rounded-mobile-report border-2 border-dashed border-outline bg-white px-18 text-center">
      <img src={uploadIcon} alt="" className="size-mobile-upload" />
      <span className="mt-4 text-mobile-upload font-bold text-navy">Take Photo, Record Video, or Upload</span>
      <span className="mt-3 text-mobile-upload-note text-placeholder">
        Supports JPG, PNG, MP4, MOV (Max 50MB) • Helps dispatch verify faster
      </span>
    </div>
  );
}
