import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {Badge} from '@astryxdesign/core/Badge';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {CameraIcon, PhotoIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon, MapPinIcon} from '@heroicons/react/24/outline';
import {photos, type Photo} from '../content';
import {getLenis} from '../motion';
import {Section} from '../ui';
import {InterestShell} from './shell';
import '../photography.css';

const ALL = 'All';

function Lightbox({items, index, onIndex, onClose}: {items: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void}) {
  const p = items[index];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const step = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    getLenis()?.stop(); // the page behind must not scroll
    closeBtn.current?.focus();
    return () => { getLenis()?.start(); opener?.focus?.(); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose, step]);
  // warm the neighbours so paging feels instant
  useEffect(() => {
    [1, -1].forEach((d) => { const n = items[(index + d + items.length) % items.length]; if (n) new Image().src = n.src; });
  }, [index, items]);

  return createPortal(
    <div className="ph-lb" role="dialog" aria-modal="true" aria-label={p.title} onClick={onClose}>
      <button ref={closeBtn} className="ph-close" aria-label="Close" onClick={onClose}><XMarkIcon /></button>
      <div className="ph-lb-stage" onClick={(e) => e.stopPropagation()}>
        <img key={p.src} src={p.src} alt={p.alt ?? p.title} />
        {items.length > 1 && <button className="ph-prev" aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeftIcon /></button>}
        {items.length > 1 && <button className="ph-next" aria-label="Next photo" onClick={() => step(1)}><ChevronRightIcon /></button>}
      </div>
      <aside className="ph-lb-meta" onClick={(e) => e.stopPropagation()}>
        <small>{String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}{p.category ? ` — ${p.category}` : ''}</small>
        <h3>{p.title}</h3>
        {p.place && <span className="ph-loc"><MapPinIcon />{p.place}</span>}
        {p.note && <blockquote>{p.note}</blockquote>}
        {(p.date || p.camera) && <span className="ph-exif">{[p.date, p.camera].filter(Boolean).join('  ·  ')}</span>}
      </aside>
    </div>,
    document.body,
  );
}

export default function PhotographyPage() {
  const [cat, setCat] = useState(ALL);
  const [open, setOpen] = useState<number | null>(null);
  const cats = useMemo(() => [ALL, ...Array.from(new Set(photos.map((p) => p.category).filter(Boolean) as string[]))], [photos.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = cat === ALL ? photos : photos.filter((p) => p.category === cat);
  const cols = shown.length <= 4 ? 2 : 3; // photos run left to right, so the numbers read in order
  const places = new Set(photos.map((p) => p.place).filter(Boolean)).size;

  return (
    <InterestShell title="Photography" intro="Frames I stopped for: places I’ve travelled, light I couldn’t walk past, and small moments from an ordinary day.">
      <Section id="shots" title="My Shots" icon={CameraIcon}>
        {photos.length === 0 ? (
          <div data-reveal className="ph-empty">
            <Icon icon={PhotoIcon} size="lg" color="secondary" />
            <Text weight="semibold">The first roll is being developed</Text>
            <Text color="secondary" size="sm" textWrap="balance">Photos appear here as soon as they’re added from the admin page.</Text>
          </div>
        ) : (
          <VStack gap={6}>
            <div data-reveal>
              <HStack justify="between" align="center" wrap="wrap" gap={3}>
                {cats.length > 2 ? (
                  <TabList value={cat} onChange={setCat} role="tablist" hasDivider={false}>
                    {cats.map((c) => <Tab key={c} value={c} label={c} panelId="ph-panel" />)}
                  </TabList>
                ) : <span />}
                <HStack gap={1.5}>
                  <Badge label={`${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}`} variant="neutral" />
                  {places > 0 && <Badge label={`${places} ${places === 1 ? 'place' : 'places'}`} variant="neutral" icon={<Icon icon={MapPinIcon} size="xsm" color="inherit" />} />}
                </HStack>
              </HStack>
            </div>
            <div key={cat} id="ph-panel" role="tabpanel" className="tab-panel ph-wall" style={{gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`}}>
              {Array.from({length: cols}, (_, c) => (
                <div key={c} className="ph-col">
                  {shown.map((p, i) => i % cols === c && (
                    <button key={p.src} className="ph-tile" onClick={() => setOpen(i)} aria-label={`Open photo: ${p.title}`}
                      style={p.width && p.height ? {aspectRatio: `${p.width} / ${p.height}`} : undefined}>
                      <img src={p.src} alt={p.alt ?? p.title} loading="lazy" decoding="async" />
                      <span className="ph-cap">
                        <small>{String(i + 1).padStart(2, '0')}{p.category ? ` — ${p.category}` : ''}</small>
                        <b>{p.title}</b>
                        {(p.place || p.date) && <span>{[p.place, p.date].filter(Boolean).join(' · ')}</span>}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </VStack>
        )}
      </Section>
      {open !== null && shown[open] && <Lightbox items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </InterestShell>
  );
}
