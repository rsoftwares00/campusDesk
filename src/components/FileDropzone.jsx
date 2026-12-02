import { useEffect, useRef, useState } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';
import { formatBytes } from '../utils/formatters.js';

export default function FileDropzone({
  file,
  onFileSelect,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  label = 'Attach photo or PDF report (optional, max 5 MB)',
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file || !file.type?.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFiles = (files) => {
    const picked = files?.[0];
    if (picked) {
      onFileSelect(picked);
    }
  };

  return (
    <div>
      <label className="block text-[13px] font-medium text-[#191919] mb-1.5">
        {label}
      </label>

      {!file ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`w-full border border-dashed rounded-xl px-4 py-5 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
            dragActive
              ? 'border-[#299D91] bg-[#EBF7F5]'
              : 'border-[#D0D5DD] bg-[#F9FAFB] hover:border-[#299D91] hover:bg-white'
          }`}
        >
          <UploadCloud className="w-5 h-5 text-[#299D91]" />
          <span className="text-xs font-medium text-[#344054]">
            Click to upload or drag &amp; drop
          </span>
          <span className="text-[11px] text-[#667085]">
            JPG, PNG, WEBP or PDF up to 5 MB
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-3 border border-[#E8EAEE] rounded-xl px-3.5 py-2.5 bg-[#F9FAFB]">
          <div className="flex items-center gap-3 min-w-0">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={file.name}
                className="w-10 h-10 rounded-lg object-cover border border-[#E8EAEE] shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-[#EBF7F5] text-[#299D91] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#191919] truncate">{file.name}</p>
              <p className="text-[11px] text-[#667085] tabular-nums">{formatBytes(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onFileSelect(null)}
            className="p-1.5 rounded-lg text-[#667085] hover:text-[#191919] hover:bg-[#E8EAEE] transition-colors"
            aria-label="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
