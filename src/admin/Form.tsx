import {useState} from 'react';
import type {Field} from '../schema';
import {api} from './api';
import ImageEditor from './ImageEditor';
import GeoFinder, {nearestDistrict, slug} from './GeoFinder';

type Obj = Record<string, unknown>;

const initials = (s: string) => s.split(/\s+/).filter((w) => /^[A-Za-z0-9]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
/** [typed field, field it fills, how]: the second is filled while it is empty or still matches what the first used to give */
const DERIVE: [string, string, (s: string) => string][] = [
  ['name', 'id', slug], ['name', 'slug', slug],
  ['title', 'alt', (s) => s], ['title', 'imageAlt', (s) => s], ['name', 'imageAlt', (s) => s],
  ['org', 'initials', initials], ['school', 'initials', initials],
];

/** A form for one object, built from the schema's field list. Calls onChange with the whole updated object. */
export function FieldsForm({fields, value, onChange}: {fields: Field[]; value: Obj; onChange: (v: Obj) => void}) {
  const keys = new Set(fields.map((f) => f.key));
  const places = keys.has('lat') && keys.has('lon') && (keys.has('name') || keys.has('school'));
  const set = (key: string, v: unknown) => {
    const next: Obj = {...value, [key]: v};
    // ids, alt texts and initials follow what you type until you edit them by hand
    for (const [src, dst, fn] of DERIVE) {
      if (key === src && keys.has(dst) && (!value[dst] || value[dst] === fn(String(value[src] ?? '')))) next[dst] = fn(String(v));
    }
    // a typed coordinate pair picks the district when none is chosen yet
    if ((key === 'lat' || key === 'lon') && keys.has('district') && !next.district && next.lat !== '' && next.lon !== '' && next.lat != null && next.lon != null) next.district = nearestDistrict(Number(next.lat), Number(next.lon));
    onChange(next);
  };
  const pickPlace = (h: {name: string; area: string; lat: number; lon: number}) => {
    const next: Obj = {...value, lat: h.lat, lon: h.lon};
    if (keys.has('district')) next.district = nearestDistrict(h.lat, h.lon);
    if (keys.has('name') && !value.name) {
      next.name = h.name;
      for (const [src, dst, fn] of DERIVE) if (src === 'name' && keys.has(dst) && !value[dst]) next[dst] = fn(h.name);
    }
    if (keys.has('area') && !value.area) next.area = h.area;
    if (keys.has('location') && !value.location) next.location = [h.name, h.area].filter(Boolean).join(', ');
    onChange(next);
  };
  return (
    <div className="adm-fields">
      {places && <GeoFinder onPick={pickPlace} />}
      {fields.filter((f) => !f.advanced).map((f) => (
        <FieldInput key={f.key} field={f} value={value[f.key]} onChange={(v) => set(f.key, v)} />
      ))}
      {fields.some((f) => f.advanced) && (
        <details className="adm-more">
          <summary>More options <span className="adm-muted">({fields.filter((f) => f.advanced).map((f) => f.label.replace(/ \(.*$/, '')).join(', ')})</span></summary>
          <div className="adm-fields">
            {fields.filter((f) => f.advanced).map((f) => (
              <FieldInput key={f.key} field={f} value={value[f.key]} onChange={(v) => set(f.key, v)} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function FieldInput({field, value, onChange}: {field: Field; value: unknown; onChange: (v: unknown) => void}) {
  const id = `f-${field.key}-${Math.random().toString(36).slice(2, 7)}`;
  const label = (
    <label htmlFor={id} className="adm-label">
      {field.label}{field.required && <span aria-hidden="true"> *</span>}
    </label>
  );

  if (field.type === 'list') {
    const items = (Array.isArray(value) ? value : []) as Obj[];
    const sub = field.fields || [];
    const blank = () => Object.fromEntries(sub.map((s) => [s.key, s.type === 'strings' || s.type === 'list' ? [] : '']));
    const move = (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= items.length) return;
      const next = [...items];
      [next[i], next[j]] = [next[j], next[i]];
      onChange(next);
    };
    return (
      <fieldset className="adm-group">
        <legend className="adm-label">{field.label}</legend>
        {items.map((it, i) => (
          <div className="adm-sub" key={i}>
            <div className="adm-sub-head">
              <span>{String(it[field.itemLabel || sub[0]?.key] || `Item ${i + 1}`)}</span>
              <span className="adm-row-actions">
                <button type="button" className="adm-mini" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                <button type="button" className="adm-mini" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>↓</button>
                <button type="button" className="adm-mini adm-danger" onClick={() => onChange(items.filter((_, k) => k !== i))}>Remove</button>
              </span>
            </div>
            <FieldsForm fields={sub} value={it} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} />
          </div>
        ))}
        <button type="button" className="adm-btn adm-secondary" onClick={() => onChange([...items, blank()])}>+ Add {field.label.toLowerCase().replace(/s$/, '')}</button>
      </fieldset>
    );
  }

  if (field.type === 'strings') {
    const text = (Array.isArray(value) ? (value as string[]) : []).join('\n');
    return (
      <div className="adm-field">
        {label}
        <textarea id={id} className="adm-input" rows={field.multiline ? 8 : 4} value={text} onChange={(e) => onChange(e.target.value.split('\n'))} />
        <span className="adm-help">One per line.</span>
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div className="adm-field">
        {label}
        <textarea id={id} className="adm-input" rows={4} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div className="adm-field">
        {label}
        <select id={id} className="adm-input" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }

  if (field.type === 'number') {
    return (
      <div className="adm-field">
        {label}
        <input id={id} className="adm-input" type="number" step={field.step ?? 'any'} min={field.min} max={field.max}
          value={value === undefined || value === null ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
      </div>
    );
  }

  if (/^(logo|image|hero|photo|poster|cover|src)$/.test(field.key)) return <ImageField id={id} label={label} value={String(value ?? '')} onChange={onChange} />;

  return (
    <div className="adm-field">
      {label}
      <input id={id} className="adm-input" type="text" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}
        placeholder={field.type === 'url' || field.type === 'embed' ? 'https://' : undefined} />
    </div>
  );
}

/** A text field for an image address, plus an Upload button (with preview & adjust modal) and a thumbnail. */
export function ImageField({id, label, value, onChange, actions, defaultAspect}: {id: string; label?: React.ReactNode; value: string; onChange: (v: unknown) => void; actions?: React.ReactNode; defaultAspect?: '4:5' | '1:1' | '16:9' | 'orig'}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pending, setPending] = useState<File | null>(null);
  const pick = (file?: File) => {
    if (!file) return;
    setErr('');
    if (!file.type.startsWith('image/')) { setErr('Choose an image file.'); return; }
    setPending(file);
  };
  const upload = async (dataUrl: string) => {
    setBusy(true); setErr('');
    try {
      const r = await api<{url: string}>('/api/upload', {method: 'POST', body: {data: dataUrl, name: pending?.name}});
      onChange(r.url);
      setPending(null);
    } catch (e) { setErr((e as Error).message || 'Upload failed.'); } finally { setBusy(false); }
  };
  return (
    <div className="adm-field">
      {label}
      <div className="adm-img-row">
        {value && <img className="adm-img-prev" src={value} alt="" loading="lazy" />}
        <input id={id} className="adm-input" type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste an address, or upload" />
        <label className={'adm-btn adm-secondary adm-upload' + (busy ? ' is-busy' : '')}>
          {busy ? 'Uploading…' : 'Upload'}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {actions}
      </div>
      {err && !pending && <span role="alert" className="adm-error">{err}</span>}
      {pending && (
        <ImageEditor
          file={pending}
          defaultAspect={defaultAspect}
          busy={busy}
          error={err}
          onCancel={() => { if (!busy) { setPending(null); setErr(''); } }}
          onConfirm={(dataUrl) => void upload(dataUrl)}
        />
      )}
    </div>
  );
}
