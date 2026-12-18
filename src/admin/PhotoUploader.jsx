// src/admin/PhotoUploader.jsx
// The photo box used by every editor in the admin panel.
import { useRef, useState } from 'react';
import { ImagePlus, Trash2, RefreshCw } from 'lucide-react';
import { uploadPhoto, cdn } from '../lib/cloudinary';

export default function PhotoUploader({ value, alt = '', onChange, onAltChange, label = 'Photo', aspect = '16/10', compact = false }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [broken, setBroken] = useState(false);
  const busy = progress !== null;

  const pick = async (file) => {
    if (!file || busy) return;
    setError(''); setBroken(false); setProgress(0);
    try {
      const r = await uploadPhoto(file, setProgress);
      onChange(r.url);
    } catch (e) {
      setError(e.message || 'The upload failed. Please try again.');
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  const dropBox = (
    <div
      style={{ aspectRatio: aspect }}
      className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-colors ${compact ? 'w-40 sm:w-44 shrink-0' : 'w-full max-w-md'} ${drag ? 'border-brand-red bg-red-50' : 'border-black/25 bg-[#FAF7F4]'}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
    >
      {value && !broken ? (
        <img src={cdn(value, compact ? 500 : 900)} alt={alt} onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-[#5B4A46] focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-red-300">
          <span className={`flex items-center justify-center rounded-full border border-brand-red/20 bg-[#F4DFDC] text-brand-red ${compact ? 'h-9 w-9' : 'h-12 w-12'}`}><ImagePlus size={compact ? 18 : 22} /></span>
          <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-[#1C1210]`}>{broken ? 'Photo broken. Pick another.' : compact ? 'Choose photo' : 'Choose a photo or drag it here'}</span>
          {!compact && <span className="text-xs">JPG, PNG or WebP. Big phone photos are shrunk automatically.</span>}
        </button>
      )}
      {busy && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FAF7F4]/90 backdrop-blur-xs" role="status" aria-live="polite">
          <span className="text-xs font-semibold">Uploading {progress}%</span>
          <span className="h-1.5 w-3/4 max-w-xs overflow-hidden rounded-full bg-black/15"><span style={{ width: `${progress}%` }} className="block h-full rounded-full bg-brand-red transition-all" /></span>
        </div>
      )}
    </div>
  );

  const actions = value && (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-brand-red/30 bg-[#FAF7F4] px-3.5 py-1.5 text-xs font-semibold text-brand-red shadow-xs transition-colors hover:bg-brand-red hover:text-white disabled:opacity-50"><RefreshCw size={13} /> Replace</button>
      <button type="button" onClick={() => { onChange(''); setBroken(false); }} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF7F4] px-3.5 py-1.5 text-xs font-semibold text-[#4A3B37] shadow-xs transition-colors hover:border-brand-red hover:text-brand-red disabled:opacity-50"><Trash2 size={13} /> Remove</button>
    </div>
  );

  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">{label}</span>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />

      {compact ? (
        <div className="flex flex-col gap-3 rounded-xl border border-black/15 bg-[#EDE4DD] p-3 sm:flex-row sm:items-center">
          {dropBox}
          <div className="space-y-2">
            {actions || <p className="text-xs text-[#5B4A46]">Drag & drop a photo or click the box. Big phone photos are shrunk automatically.</p>}
            {value && <p className="text-xs text-[#5B4A46]">Click <b>Replace</b> or drag a new photo onto the preview to swap it.</p>}
          </div>
        </div>
      ) : (
        <>
          {dropBox}
          {value && <div className="mt-3">{actions}</div>}
        </>
      )}

      {error && <p role="alert" className="mt-3 rounded-xl border border-brand-red/25 bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red">{error}</p>}

      {onAltChange && (
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Describe the photo</span>
          <input value={alt} onChange={(e) => onAltChange(e.target.value)} maxLength={140} placeholder="For example: Pupils running a relay race on sports day" className="w-full rounded-xl border border-black/15 bg-[#EDE4DD] px-4 py-3 text-[15px] text-[#1C1210] outline-none transition focus:border-brand-red focus:bg-[#FCFBF9] focus:ring-4 focus:ring-red-200/50" />
          <span className="mt-1 block text-xs text-[#5B4A46]">Helps visitors who cannot see the photo, and helps Google understand it.</span>
        </label>
      )}
    </div>
  );
}