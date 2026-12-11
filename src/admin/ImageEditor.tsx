import {useEffect, useRef, useState} from 'react';
import {XMarkIcon, ArrowPathIcon, ArrowUturnLeftIcon, ArrowUturnRightIcon} from '@heroicons/react/24/outline';

type AspectOption = {id: string; label: string; ratio: number | null};
const ASPECTS: AspectOption[] = [
  {id: '4:5', label: '4:5', ratio: 4 / 5},
  {id: '1:1', label: '1:1', ratio: 1},
  {id: '16:9', label: '16:9', ratio: 16 / 9},
  {id: 'orig', label: 'Original', ratio: null},
];

const FRAME_MAX_W = 420;
const FRAME_MAX_H = 340;

/** Interactive preview & adjust modal shown before uploading an image: drag to pan, zoom, rotate, pick aspect ratio. */
export default function ImageEditor({
  file,
  defaultAspect,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  file: File;
  defaultAspect?: '4:5' | '1:1' | '16:9' | 'orig';
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (dataUrl: string) => void;
}) {
  const [src, setSrc] = useState('');
  const [nat, setNat] = useState({w: 0, h: 0});
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({x: 0, y: 0});
  const [rot, setRot] = useState(0); // degrees, multiples of 90
  const [aspectId, setAspectId] = useState<string>(defaultAspect ?? 'orig');
  const drag = useRef<{x: number; y: number; px: number; py: number} | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Effective natural dimensions after 90/270 rotation
  const swapped = ((rot % 360) + 360) % 360 === 90 || ((rot % 360) + 360) % 360 === 270;
  const effW = swapped ? nat.h : nat.w;
  const effH = swapped ? nat.w : nat.h;

  // Frame size inside preview area based on selected aspect ratio
  const selectedRatio = ASPECTS.find((a) => a.id === aspectId)?.ratio ?? (effW && effH ? effW / effH : 1);
  let frameW = FRAME_MAX_W;
  let frameH = frameW / selectedRatio;
  if (frameH > FRAME_MAX_H) {
    frameH = FRAME_MAX_H;
    frameW = frameH * selectedRatio;
  }

  // Base cover scale so the image always fills the frame at zoom = 1
  const baseScale = effW && effH ? Math.max(frameW / effW, frameH / effH) : 1;
  const drawW = nat.w * baseScale * zoom;
  const drawH = nat.h * baseScale * zoom;
  const dispW = effW * baseScale * zoom;
  const dispH = effH * baseScale * zoom;
  const maxPanX = Math.max(0, (dispW - frameW) / 2);
  const maxPanY = Math.max(0, (dispH - frameH) / 2);
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  const clampedPan = {x: clamp(pan.x, maxPanX), y: clamp(pan.y, maxPanY)};

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = {x: e.clientX, y: e.clientY, px: clampedPan.x, py: clampedPan.y};
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setPan({
      x: clamp(drag.current.px + (e.clientX - drag.current.x), maxPanX),
      y: clamp(drag.current.py + (e.clientY - drag.current.y), maxPanY),
    });
  };
  const onPointerUp = () => { drag.current = null; };
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(1, Math.min(3, +(z - e.deltaY * 0.0015).toFixed(2))));
  };

  const reset = () => { setZoom(1); setPan({x: 0, y: 0}); setRot(0); };

  const exportImage = () => {
    const img = imgRef.current;
    if (!img || !nat.w || !nat.h) return;
    // Render the crop frame at high resolution (max side 1600px) and compress to WebP < 650KB.
    let outScale = Math.min(1600 / Math.max(frameW, frameH), 1 / (baseScale * zoom));
    if (!Number.isFinite(outScale) || outScale <= 0) outScale = 1;
    for (;;) {
      const cw = Math.max(1, Math.round(frameW * outScale));
      const ch = Math.max(1, Math.round(frameH * outScale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d')!;
      ctx.translate(cw / 2 + clampedPan.x * outScale, ch / 2 + clampedPan.y * outScale);
      ctx.rotate((rot * Math.PI) / 180);
      const dw = drawW * outScale;
      const dh = drawH * outScale;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      const dataUrl = canvas.toDataURL('image/webp', 0.85);
      if (dataUrl.length < 650 * 1024 || Math.max(cw, ch) < 320) {
        onConfirm(dataUrl);
        return;
      }
      outScale *= 0.8;
    }
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Adjust image">
      <div className="adm-modal">
        <div className="adm-modal-head">
          <h3>Preview &amp; adjust</h3>
          <button type="button" className="adm-mini" aria-label="Close" disabled={busy} onClick={onCancel}><XMarkIcon width={16} height={16} /></button>
        </div>

        <div className="adm-crop-stage">
          <div
            className="adm-crop-frame"
            style={{width: frameW, height: frameH}}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
          >
            {src && (
              <img
                ref={imgRef}
                src={src}
                alt="Preview"
                draggable={false}
                onLoad={(e) => {
                  const el = e.currentTarget;
                  setNat({w: el.naturalWidth, h: el.naturalHeight});
                }}
                style={{
                  width: drawW,
                  height: drawH,
                  transform: `translate(-50%, -50%) translate(${clampedPan.x}px, ${clampedPan.y}px) rotate(${rot}deg)`,
                }}
              />
            )}
          </div>
          <span className="adm-help">Drag to reposition · scroll or slide to zoom</span>
        </div>

        <div className="adm-crop-controls">
          <label className="adm-crop-zoom">
            <span className="adm-label">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
            <span className="adm-muted">{zoom.toFixed(1)}×</span>
          </label>

          <div className="adm-crop-row">
            <div className="adm-crop-group" role="group" aria-label="Aspect ratio">
              {ASPECTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={'adm-mini' + (aspectId === a.id ? ' is-active' : '')}
                  onClick={() => { setAspectId(a.id); setPan({x: 0, y: 0}); }}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <div className="adm-crop-group">
              <button type="button" className="adm-mini" title="Rotate left" aria-label="Rotate left" onClick={() => setRot((r) => r - 90)}><ArrowUturnLeftIcon width={15} height={15} /></button>
              <button type="button" className="adm-mini" title="Rotate right" aria-label="Rotate right" onClick={() => setRot((r) => r + 90)}><ArrowUturnRightIcon width={15} height={15} /></button>
              <button type="button" className="adm-mini" title="Reset adjustments" aria-label="Reset adjustments" onClick={reset}><ArrowPathIcon width={15} height={15} /></button>
            </div>
          </div>
        </div>

        {error && <span role="alert" className="adm-error">{error}</span>}

        <div className="adm-actions adm-modal-actions">
          <button type="button" className="adm-btn adm-secondary" disabled={busy} onClick={onCancel}>Cancel</button>
          <button type="button" className="adm-btn" disabled={busy || !nat.w} onClick={exportImage}>
            {busy ? 'Uploading…' : 'Upload image'}
          </button>
        </div>
      </div>
    </div>
  );
}
