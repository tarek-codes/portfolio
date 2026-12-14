import {useState, type ComponentType, type ReactNode, type SVGProps} from 'react';
import {api} from './api';
import {
  IdentificationIcon, EnvelopeIcon, LinkIcon, UserCircleIcon, SparklesIcon, BriefcaseIcon, DocumentTextIcon, PlusIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import {brandIcons} from '../icons';
import {hobbyIcon} from '../hobby-icons';
import {ImageField} from './Form';

type Obj = Record<string, unknown>;
type Ico = ComponentType<SVGProps<SVGSVGElement>>;

const HOBBY_KEYS = ['travel', 'music', 'gaming', 'learning', 'watching', 'photography', 'writing', 'memes', 'other'];
const str = (v: unknown) => String(v ?? '');
const list = (v: unknown) => (Array.isArray(v) ? (v as Obj[]) : []);

/** A titled card: a small icon, a heading and a line of help, optional Save button in the top right, then the fields. */
function Card({icon: I, color, title, hint, onSave, saveLabel, busy, children}: {
  icon: Ico; color: string; title: string; hint: string;
  onSave?: () => void; saveLabel?: string; busy?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="adm-sec" style={{['--c' as string]: color}}>
      <header className="adm-sec-head">
        <span className="adm-sec-ico" aria-hidden="true"><I /></span>
        <div className="adm-sec-title"><h3>{title}</h3><p className="adm-muted">{hint}</p></div>
        {onSave && (
          <button type="button" className="adm-btn adm-sec-save" disabled={busy} onClick={onSave}>
            {busy ? 'Saving…' : saveLabel ?? 'Save'}
          </button>
        )}
      </header>
      <div className="adm-sec-body">{children}</div>
    </section>
  );
}

/** A text input with an icon inside it. */
function IconInput({icon: I, label, value, onChange, placeholder, type = 'text'}: {icon: Ico; label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string}) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      <span className="adm-ico-input">
        <I aria-hidden="true" />
        <input className="adm-input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      </span>
    </label>
  );
}

/** Rows for a list of small items, each with an icon, its fields, and move / remove buttons. */
function Rows({items, onChange, blank, icon, children, addLabel}: {
  items: Obj[]; onChange: (v: Obj[]) => void; blank: Obj; addLabel: string;
  icon: (it: Obj) => ReactNode; children: (it: Obj, set: (k: string, v: string) => void) => ReactNode;
}) {
  const move = (i: number, d: number) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  return (
    <div className="adm-rows">
      {items.map((it, i) => (
        <div className="adm-row" key={i}>
          <span className="adm-row-ico">{icon(it)}</span>
          <div className="adm-row-fields">{children(it, (k, v) => onChange(items.map((x, j) => (j === i ? {...x, [k]: v} : x))))}</div>
          <span className="adm-row-btns">
            <button type="button" className="adm-mini" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpIcon aria-hidden="true" /></button>
            <button type="button" className="adm-mini" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDownIcon aria-hidden="true" /></button>
            <button type="button" className="adm-mini adm-danger" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}><TrashIcon aria-hidden="true" /></button>
          </span>
        </div>
      ))}
      <button type="button" className="adm-btn adm-secondary adm-add" onClick={() => onChange([...items, {...blank}])}><PlusIcon aria-hidden="true" />{addLabel}</button>
    </div>
  );
}

const DEFAULT_CV = '/docs/Tarek_Alam_Bhuiyan_CV.pdf';

/** Your hand-made CV: upload a PDF (as often as you like) or paste a link. It shows first in the CV builder, under "Original". */
function CvUpload({value, onChange}: {value: string; onChange: (v: string) => void}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    setErr('');
    if (file.type !== 'application/pdf') { setErr('Choose a PDF file.'); return; }
    if (file.size > 700 * 1024) { setErr('That PDF is over 700 KB. Compress it, or paste a link to it instead.'); return; }
    setBusy(true);
    try {
      const data = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error('Could not read the file.')); r.readAsDataURL(file); });
      const r = await api<{url: string}>('/api/upload', {method: 'POST', body: {data, name: file.name}});
      onChange(r.url);
    } catch (e) { setErr((e as Error).message || 'Upload failed.'); } finally { setBusy(false); }
  };
  return (
    <div className="adm-field">
      <span className="adm-label">CV file (PDF)</span>
      <div className="adm-img-row">
        <input className="adm-input" type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste a PDF address, or upload" aria-label="CV address" />
        <label className={'adm-btn adm-secondary adm-upload' + (busy ? ' is-busy' : '')}>
          {busy ? 'Uploading…' : 'Upload PDF'}
          <input type="file" accept="application/pdf" hidden disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {value && <a className="adm-btn adm-secondary" href={value} target="_blank" rel="noreferrer">View</a>}
        {value !== DEFAULT_CV && <button type="button" className="adm-btn adm-secondary" onClick={() => onChange(DEFAULT_CV)}>Use the built-in CV</button>}
      </div>
      {err && <span role="alert" className="adm-error">{err}</span>}
      <span className="adm-help">Then press Save. Upload a new PDF any time to replace it.</span>
    </div>
  );
}

const linkIcon = (label: string): Ico => (brandIcons as Record<string, Ico>)[label] ?? LinkIcon;

export default function ProfileForm({
  profile, setProfile, about, setAbout, busy, onSaveProfile, onSaveAbout,
}: {
  profile: Obj; setProfile: (v: Obj) => void;
  about: Obj; setAbout: (v: Obj) => void;
  busy?: boolean;
  onSaveProfile: (label: string) => void;
  onSaveAbout: (label: string) => void;
}) {
  const p = (k: string, v: unknown) => setProfile({...profile, [k]: v});
  const a = (k: string, v: unknown) => setAbout({...about, [k]: v});
  return (
    <>
      <Card icon={IdentificationIcon} color="#3b82f6" title="Identity" hint="Your name, headline and the summary at the top of the home page." onSave={() => onSaveProfile('Identity')} saveLabel="Save identity" busy={busy}>
        <div className="adm-two">
          <IconInput icon={UserCircleIcon} label="Name *" value={str(profile.name)} onChange={(v) => p('name', v)} />
          <IconInput icon={BriefcaseIcon} label="Headline" value={str(profile.role)} onChange={(v) => p('role', v)} />
        </div>
        <label className="adm-field">
          <span className="adm-label">Summary</span>
          <textarea className="adm-input" rows={4} value={str(profile.summary)} onChange={(e) => p('summary', e.target.value)} />
        </label>
      </Card>

      <Card icon={DocumentTextIcon} color="#06b6d4" title="Original CV" hint="The CV you made yourself. Visitors see it first in the CV builder, under the Original pill." onSave={() => onSaveProfile('Original CV')} saveLabel="Save CV" busy={busy}>
        <CvUpload value={str(profile.cv)} onChange={(v) => p('cv', v)} />
      </Card>

      <Card icon={EnvelopeIcon} color="#10b981" title="Contact and links" hint="Your email and the buttons under your name. GitHub, LinkedIn, LeetCode and X get their own logo." onSave={() => onSaveProfile('Contact and links')} saveLabel="Save contact & links" busy={busy}>
        <IconInput icon={EnvelopeIcon} label="Email" type="email" value={str(profile.email)} onChange={(v) => p('email', v)} />
        <span className="adm-label">Social links</span>
        <Rows items={list(profile.links)} onChange={(v) => p('links', v)} blank={{label: '', href: ''}} addLabel="Add a link"
          icon={(it) => { const I = linkIcon(str(it.label)); return <I aria-hidden="true" />; }}>
          {(it, set) => (
            <>
              <input className="adm-input adm-w-label" aria-label="Label" placeholder="Label, e.g. GitHub" value={str(it.label)} onChange={(e) => set('label', e.target.value)} />
              <span className="adm-ico-input adm-grow">
                <ArrowTopRightOnSquareIcon aria-hidden="true" />
                <input className="adm-input" aria-label="URL" placeholder="https://" value={str(it.href)} onChange={(e) => set('href', e.target.value)} />
              </span>
            </>
          )}
        </Rows>
      </Card>

      <Card icon={DocumentTextIcon} color="#8b5cf6" title="About me" hint="The portrait photos (shown as a double-click deck) and the story in the About Me section." onSave={() => onSaveAbout('About me')} saveLabel="Save about me" busy={busy}>
        <ImageField id="about-photo" label={<span className="adm-label">Main photo</span>} value={str(about.photo)} onChange={(v) => a('photo', v)} defaultAspect="4:5" />
        <div className="adm-field">
          <span className="adm-label">More photos in the deck</span>
          <div className="adm-rows">
            {(Array.isArray(about.morePhotos) ? (about.morePhotos as string[]) : []).map((url, i, arr) => {
              const setMore = (next: string[]) => a('morePhotos', next);
              const move = (d: number) => {
                const n = [...arr];
                [n[i], n[i + d]] = [n[i + d], n[i]];
                setMore(n);
              };
              return (
                <ImageField
                  key={i}
                  id={`about-more-photo-${i}`}
                  value={str(url)}
                  defaultAspect="4:5"
                  onChange={(v) => setMore(arr.map((x, j) => (j === i ? str(v) : x)))}
                  actions={
                    <span className="adm-row-btns">
                      <button type="button" className="adm-mini" aria-label="Move up" disabled={i === 0} onClick={() => move(-1)}><ArrowUpIcon aria-hidden="true" /></button>
                      <button type="button" className="adm-mini" aria-label="Move down" disabled={i === arr.length - 1} onClick={() => move(1)}><ArrowDownIcon aria-hidden="true" /></button>
                      <button type="button" className="adm-mini adm-danger" aria-label="Remove" onClick={() => setMore(arr.filter((_, j) => j !== i))}><TrashIcon aria-hidden="true" /></button>
                    </span>
                  }
                />
              );
            })}
            <button
              type="button"
              className="adm-btn adm-secondary adm-add"
              onClick={() => a('morePhotos', [...(Array.isArray(about.morePhotos) ? (about.morePhotos as string[]) : []), ''])}
            >
              <PlusIcon aria-hidden="true" />Add a photo
            </button>
          </div>
        </div>
        <label className="adm-field">
          <span className="adm-label">Story, one paragraph per line</span>
          <textarea className="adm-input" rows={8} value={list(about.paragraphs).join('\n')} onChange={(e) => a('paragraphs', e.target.value.split('\n'))} />
        </label>
      </Card>

      <Card icon={SparklesIcon} color="#f97316" title="Hobbies and interests" hint="The hobby badges, and the professional interests shown beside your photo." onSave={() => onSaveAbout('Hobbies and interests')} saveLabel="Save hobbies & interests" busy={busy}>
        <span className="adm-label">Hobbies</span>
        <Rows items={list(about.hobbies)} onChange={(v) => a('hobbies', v)} blank={{label: '', to: '', icon: 'other'}} addLabel="Add a hobby"
          icon={(it) => { const I = hobbyIcon(str(it.icon)); return <I aria-hidden="true" />; }}>
          {(it, set) => (
            <>
              <input className="adm-input adm-w-label" aria-label="Label" placeholder="Label" value={str(it.label)} onChange={(e) => set('label', e.target.value)} />
              <input className="adm-input adm-grow" aria-label="Link to page" placeholder="Page, e.g. /interests/music (optional)" value={str(it.to)} onChange={(e) => set('to', e.target.value)} />
              <select className="adm-input adm-w-icon" aria-label="Icon" value={str(it.icon)} onChange={(e) => set('icon', e.target.value)}>
                {HOBBY_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </>
          )}
        </Rows>
        <label className="adm-field">
          <span className="adm-label">Professional interests, one per line</span>
          <textarea className="adm-input" rows={6} value={list(about.interests).join('\n')} onChange={(e) => a('interests', e.target.value.split('\n'))} />
        </label>
      </Card>
    </>
  );
}
