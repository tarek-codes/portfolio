import {useState} from 'react';
import {api} from './api';

type Obj = Record<string, unknown>;

/** Shrinks an image to at most 1600px on its long side and WebP under ~650 KB (what /api/upload accepts). */
async function shrink(file: File): Promise<{data: string; w: number; h: number}> {
  const bmp = await createImageBitmap(file);
  let scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  for (let q = 0.85; ; q -= 0.1) {
    const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
    const data = c.toDataURL('image/webp', q);
    if (data.length < 650 * 1024 || Math.max(w, h) < 320) return {data, w, h};
    if (q < 0.5) { scale *= 0.8; q = 0.95; }
  }
}

const titleOf = (name: string) => {
  const t = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t ? t[0].toUpperCase() + t.slice(1) : 'Untitled';
};

/** Pick many pictures at once: each is resized, uploaded and added as a new item with a title from its file name. */
export default function BulkUpload({kind, onAdd}: {kind: 'photos' | 'memes'; onAdd: (items: Obj[]) => Promise<void>}) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) { setStatus('Choose image files.'); return; }
    setBusy(true);
    const items: Obj[] = [];
    try {
      for (let i = 0; i < imgs.length; i++) {
        setStatus(`Uploading ${i + 1} of ${imgs.length}…`);
        const {data, w, h} = await shrink(imgs[i]);
        const r = await api<{url: string}>('/api/upload', {method: 'POST', body: {data, name: imgs[i].name}});
        const title = titleOf(imgs[i].name);
        items.push(kind === 'photos' ? {src: r.url, title, alt: title, width: w, height: h} : {src: r.url, title});
      }
      setStatus('Saving…');
      await onAdd(items);
      setStatus('');
    } catch (e) {
      setStatus(`${(e as Error).message || 'Upload failed.'}${items.length ? ` ${items.length} uploaded before the error were not saved.` : ''}`);
    } finally { setBusy(false); }
  };
  return (
    <div className="adm-actions">
      <label className={'adm-btn adm-secondary adm-upload' + (busy ? ' is-busy' : '')}>
        {busy ? 'Working…' : `Upload several ${kind} at once`}
        <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { void run([...(e.target.files || [])]); e.target.value = ''; }} />
      </label>
      {status && <span className="adm-help" role="status">{status}</span>}
    </div>
  );
}
