import {useRef, useState} from 'react';
import {Dialog} from '@astryxdesign/core/Dialog';
import {HStack} from '@astryxdesign/core/HStack';
import {Icon} from '@astryxdesign/core/Icon';
import {XMarkIcon, PrinterIcon, ArrowTopRightOnSquareIcon, EnvelopeIcon, PencilSquareIcon, CheckIcon, ArrowDownTrayIcon} from '@heroicons/react/24/outline';
import {profile, experience, education, skills, projects, achievements} from './content';
import {brandIcons} from './icons';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/jetbrains-mono';

type CvFormat = 'ats' | 'latex' | 'modern' | 'executive' | 'dev' | 'minimal' | 'compact';
type CvRoleId = 'default' | 'fullstack' | 'backend' | 'frontend' | 'aiml' | 'swe';

type RolePreset = {
  id: CvRoleId;
  label: string;
  headline: string;
  summary: string;
  skillOrder: string[];
  projectOrder: string[];
};

const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'default',
    label: 'Default',
    headline: profile.role.replace(/\s*·\s*Generalist\b/gi, '').trim(),
    summary: profile.summary,
    skillOrder: [],
    projectOrder: [],
  },
  {
    id: 'fullstack',
    label: 'Full-Stack',
    headline: 'Full-Stack Software Engineer · AI-Native Developer',
    summary: 'Software engineer based in Dhaka building end-to-end web applications, REST APIs, real-time features, and AI-powered products with a strong foundation in data structures and system design.',
    skillOrder: ['Web & Backend', 'Languages', 'AI / ML', 'Data & Tools'],
    projectOrder: ['avn', 'khoroch', 'assignflow', 'vibespot', 'petsphere'],
  },
  {
    id: 'backend',
    label: 'Backend',
    headline: 'Backend Software Engineer · APIs & Data Systems',
    summary: 'Backend-focused software engineer in Dhaka specializing in REST APIs, authentication, database design, data pipelines, and reliable server-side architecture.',
    skillOrder: ['Web & Backend', 'Data & Tools', 'Languages', 'AI / ML'],
    projectOrder: ['avn', 'assignflow', 'school-result-engine', 'khoroch', 'enterprise-network'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    headline: 'Frontend Engineer · React & TypeScript',
    summary: 'Frontend-leaning full-stack engineer crafting responsive, accessible, and fast React & TypeScript interfaces backed by clean API integrations.',
    skillOrder: ['Web & Backend', 'Languages', 'Data & Tools', 'AI / ML'],
    projectOrder: ['khoroch', 'vibespot', 'petsphere', 'avn', 'assignflow'],
  },
  {
    id: 'aiml',
    label: 'AI / ML',
    headline: 'AI / ML Engineer · NLP & Applied Deep Learning',
    summary: 'CS graduate and AI-native engineer focused on machine learning, NLP, RAG pipelines, computer vision, and shipping practical ML systems into production.',
    skillOrder: ['AI / ML', 'Languages', 'Data & Tools', 'Web & Backend'],
    projectOrder: ['xeb-fusenet', 'fishlens', 'word2sense', 'mycopredict', 'smart-irrigation'],
  },
  {
    id: 'swe',
    label: 'Software Engineer',
    headline: 'Software Engineer · Full-Stack & AI Systems',
    summary: 'Based in Dhaka, Bangladesh, I build full-stack web applications, backend services, and AI systems with a solid foundation in data structures, algorithms, and system design.',
    skillOrder: ['Languages', 'Web & Backend', 'Data & Tools', 'AI / ML'],
    projectOrder: ['avn', 'xeb-fusenet', 'khoroch', 'assignflow', 'fishlens'],
  },
];

const DEFAULT_CV = '/docs/Tarek_Alam_Bhuiyan_CV.pdf';
/** Only a same-site path or an http(s) address may reach href/src; anything else falls back to the built-in CV. */
const cvUrl = (u: string) => (/^(https?:\/\/|\/(?!\/))/i.test(u) ? u : DEFAULT_CV);
const FORMATS: {id: CvFormat; label: string}[] = [
  {id: 'ats', label: 'Classic (ATS)'},
  {id: 'latex', label: 'LaTeX'},
  {id: 'modern', label: 'Modern'},
  {id: 'executive', label: 'Executive'},
  {id: 'dev', label: 'Developer'},
  {id: 'minimal', label: 'Minimal'},
  {id: 'compact', label: 'Compact'},
];

const firstSentence = (s: string) => {
  const clean = s.trim();
  const dot = clean.search(/\.\s/);
  return dot > 20 ? clean.slice(0, dot + 1) : clean;
};

function orderBy<T>(items: T[], getKey: (item: T) => string, preferred: string[]) {
  const rank = (k: string) => {
    const i = preferred.indexOf(k);
    return i === -1 ? preferred.length : i;
  };
  return [...items].sort((a, b) => rank(getKey(a)) - rank(getKey(b)));
}

/** the address as plain text, so a parser or a printout still has it (no protocol, no trailing slash) */
const shown = (href: string) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** each network in its own brand colour */
const BRAND: Record<string, string> = {GitHub: '#181717', LinkedIn: '#0a66c2', LeetCode: '#f59e0b', X: '#000000'};
const tint = (color: string) => ({color, display: 'inline-flex'} as const);

function ContactLine() {
  return (
    <div className="cv-contact">
      <a href={`mailto:${profile.email}`}><span style={tint('#dc2626')}><Icon icon={EnvelopeIcon} size="xsm" color="inherit" /></span>{profile.email}</a>
      {profile.links.map((l) => {
        const Brand = brandIcons[l.label as keyof typeof brandIcons];
        return (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label}>
            {Brand && <span style={tint(BRAND[l.label] ?? '#141518')}><Icon icon={Brand} size="xsm" color="inherit" /></span>}{shown(l.href)}
          </a>
        );
      })}
    </div>
  );
}

function SummarySec({summary}: {summary: string}) {
  return (
    <section className="cv-sec">
      <h3>Summary</h3>
      <p className="cv-para">{summary}</p>
    </section>
  );
}

function ExperienceSec() {
  return (
    <section className="cv-sec">
      <h3>Experience</h3>
      <div className="cv-exp-list">
        {experience.map((e, i) => (
          <div key={i} className="cv-item">
            <div className="cv-row">
              <span className="cv-org-line">
                {e.logo && (
                  <img
                    src={e.logo}
                    alt=""
                    className={`cv-logo${/elite/i.test(e.org ?? '') ? ' is-lg' : ''}`}
                    style={e.logoBg ? {background: e.logoBg} : undefined}
                  />
                )}
                <strong>{e.role}</strong>
                <span className="cv-sep">·</span>
                <span className="cv-sub">{e.org}</span>
              </span>
              <span className="cv-meta">{e.when} · {e.where}</span>
            </div>
            {e.points?.length > 0 && (
              <ul className="cv-list">
                {e.points.slice(0, 2).map((pt, j) => <li key={j}>{firstSentence(pt)}</li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function EducationSec() {
  const uniOnly = education.filter((e) => /university|bsc|b\.sc|msc|m\.sc|bachelor|master/i.test(`${e.degree} ${e.school}`));
  const items = uniOnly.length ? uniOnly : education.slice(0, 1);
  return (
    <section className="cv-sec">
      <h3>Education</h3>
      <div className="cv-edu-list">
        {items.map((e, i) => (
          <div key={i} className="cv-item">
            <div className="cv-row">
              <span className="cv-org-line">
                {e.logo && (
                  <img
                    src={e.logo}
                    alt=""
                    className="cv-logo"
                    style={e.logoBg ? {background: e.logoBg} : undefined}
                  />
                )}
                <strong>{e.degree}</strong>
                <span className="cv-sep">·</span>
                <span className="cv-sub">{e.school}</span>
              </span>
              <span className="cv-meta">{[e.when, e.where].filter(Boolean).join(' · ')}</span>
            </div>
            {e.note && <div className="cv-note">{firstSentence(e.note)}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

function SkillsSec({role}: {role: RolePreset}) {
  const filtered = skills.filter((s) => !/spoken\s*languages/i.test(s.group));
  const ordered = orderBy(filtered, (s) => s.group, role.skillOrder);
  return (
    <section className="cv-sec">
      <h3>Technical Skills</h3>
      <div className="cv-skills-grid">
        {ordered.map((s) => (
          <div key={s.group} className="cv-skill-row">
            <strong>{s.group}:</strong> <span>{s.items.join(', ')}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectsSec({role}: {role: RolePreset}) {
  if (!projects.length) return null;
  const ordered = orderBy(projects, (p) => p.slug, role.projectOrder).slice(0, 8);
  return (
    <section className="cv-sec">
      <h3>Selected Projects</h3>
      <div className="cv-proj-grid">
        {ordered.map((p) => (
          <div key={p.slug} className="cv-proj-card">
            <div className="cv-row">
              <strong className="cv-proj-title">
                {p.name}
                {p.code && <a href={p.code} target="_blank" rel="noopener noreferrer" className="cv-inline-link">GitHub ↗</a>}
                {!p.code && p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="cv-inline-link">Live ↗</a>}
              </strong>
            </div>
            {p.tagline && <div className="cv-sub">{firstSentence(p.tagline)}</div>}
            {p.stack?.length > 0 && <div className="cv-note">{p.stack.slice(0, 5).join(' · ')}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

function AchievementsSec() {
  if (!achievements.length) return null;
  return (
    <section className="cv-sec">
      <h3>Achievements &amp; Certifications</h3>
      <ul className="cv-list cv-ach-grid">
        {achievements.slice(0, 6).map((a, i) => (
          <li key={i}>
            <strong>{a.title}</strong>
            {a.note && a.note.length <= 42 ? <span className="cv-note"> — {a.note}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Per-format looks (all single-column), shared by the on-screen sheet and the printed page (sizes in em, so both scale the same). */
const FORMAT_CSS = `
  /* every format is ONE column, in the same plain order (Summary, Skills, Experience, Projects, Education, Achievements) so a recruiter's
     parser reads it top to bottom; the formats only differ in typography, rules and spacing */
  .cv-skills-grid, .cv-ach-grid { grid-template-columns: 1fr; }
  .cv-skills-grid { gap: 3px; }
  .cv-proj-grid { grid-template-columns: 1fr 1fr; gap: 9px 26px; }
  .cv-ach-grid { gap: 2px; }
  .cv-contact a { word-break: break-all; }
  

  .cv-doc-head h2 { font-weight: 700; letter-spacing: -0.02em; }
  .cv-contact { gap: 2px 16px; }
  .cv-contact a { color: #23272e; }
  .cv-item strong { font-weight: 650; }
  .cv-skill-row strong { color: #141518; font-weight: 650; }
  .cv-ach-grid { display: block; padding-left: 0; list-style: none; }
  .cv-ach-grid li { display: inline; }
  .cv-ach-grid li:not(:last-child)::after { content: '  ·  '; color: #9ca3af; white-space: pre; }

  /* Classic (ATS): plain, centred header, a rule under every heading, no logos */
  .cv-fmt-ats .cv-doc-head { text-align: center; align-items: center; border-bottom: 1.5px solid #141518; padding-bottom: 0.8em; }
  .cv-fmt-ats .cv-contact { justify-content: center; }
  .cv-fmt-ats .cv-sec h3 { color: #141518; border-bottom: 1px solid #141518; padding-bottom: 2px; }

  /* LaTeX: serif, small-caps name and headings, thin rules, italic dates and companies */
  .cv-fmt-latex, .cv-fmt-latex .cv-sheet { font-family: 'Newsreader Variable', 'Latin Modern Roman', 'Computer Modern', Georgia, 'Times New Roman', serif; }
  .cv-fmt-latex .cv-doc-head { text-align: center; align-items: center; padding-bottom: 0.5em; }
  .cv-fmt-latex .cv-doc-head h2 { font-size: 2.3em; font-weight: 500; font-variant: small-caps; letter-spacing: 0.03em; }
  .cv-fmt-latex .cv-role { font-style: italic; }
  .cv-fmt-latex .cv-contact { justify-content: center; }
  .cv-fmt-latex .cv-sec h3 { font-variant: small-caps; text-transform: none; font-size: 1.12em; font-weight: 600; letter-spacing: 0.05em; color: #141518; border-bottom: 0.75px solid #141518; padding-bottom: 1px; }
  .cv-fmt-latex .cv-meta, .cv-fmt-latex .cv-sub { font-style: italic; }
  .cv-fmt-latex .cv-list { list-style: disc; }

  /* Modern: blue accent bar and headings, a light blue rule under each heading, company logos kept */
  .cv-fmt-modern .cv-doc-head { border-top: 5px solid #2563eb; padding-top: 0.9em; }
  .cv-fmt-modern .cv-doc-head h2 { color: #1d4ed8; }
  .cv-fmt-modern .cv-sec h3 { color: #2563eb; border-bottom: 1px solid #cfdcfb; padding-bottom: 3px; }
  .cv-fmt-modern .cv-skill-row strong { color: #1d4ed8; }

  /* Executive: serif, left-aligned masthead between two dark rules, small-caps titles with a gold underline, larger summary */
  .cv-fmt-executive .cv-doc-head { border-top: 3px solid #141518; border-bottom: 1px solid #b08d57; padding: 0.9em 0 0.8em; }
  .cv-fmt-executive .cv-doc-head h2 { font-family: 'Newsreader Variable', Georgia, serif; font-size: 2.3em; font-weight: 600; letter-spacing: 0.01em; }
  .cv-fmt-executive .cv-role { letter-spacing: 0.04em; }
  .cv-fmt-executive .cv-sec h3 { font-family: 'Newsreader Variable', Georgia, serif; font-size: 1.12em; letter-spacing: 0.1em; color: #141518; border-bottom: 2px solid #b08d57; padding-bottom: 3px; }
  .cv-fmt-executive .cv-para { font-size: 1.04em; line-height: 1.55; }

  /* Developer: monospace name, headings and dates, a teal rule, skills in monospace */
  .cv-fmt-dev .cv-doc-head { border-left: 4px solid #0f766e; padding-left: 0.9em; }
  .cv-fmt-dev .cv-doc-head h2, .cv-fmt-dev .cv-sec h3, .cv-fmt-dev .cv-meta, .cv-fmt-dev .cv-skill-row { font-family: 'JetBrains Mono Variable', ui-monospace, monospace; }
  .cv-fmt-dev .cv-sec h3 { color: #0f766e; }
  .cv-fmt-dev .cv-sec h3::before { content: '// '; opacity: 0.65; }
  .cv-fmt-dev .cv-skill-row strong { color: #0f766e; }
  .cv-fmt-dev .cv-inline-link { color: #0f766e; }

  /* Minimal: lots of air, light name, quiet grey headings, a single hairline under the header, no logos */
  .cv-fmt-minimal .cv-doc-head { padding-bottom: 1.1em; border-bottom: 1px solid #e2e5ea; }
  .cv-fmt-minimal .cv-doc-head h2 { font-weight: 400; letter-spacing: -0.03em; }
  .cv-fmt-minimal .cv-sec h3 { font-weight: 500; text-transform: none; letter-spacing: 0.02em; font-size: 1em; color: #23272e; }

  /* Compact: name and contact on one row, tight spacing to fit the most on a page */
  .cv-fmt-compact .cv-doc-head { display: grid; grid-template-columns: 1fr auto; align-items: end; padding-bottom: 0.5em; border-bottom: 1.5px solid #141518; }
  .cv-fmt-compact .cv-doc-head h2 { font-size: 1.9em; }
  .cv-fmt-compact .cv-contact { grid-column: 2; grid-row: 1 / span 2; justify-content: flex-end; margin: 0; max-width: 28em; }
  .cv-fmt-compact .cv-sec { gap: 3px; }
  .cv-fmt-compact .cv-list { gap: 1px; }
  .cv-fmt-compact .cv-exp-list, .cv-fmt-compact .cv-edu-list { gap: 6px; }
  .cv-fmt-compact .cv-proj-grid { gap: 4px; }

  /* section titles as filled pills: black, or blue in the blue formats */
  .cv-sec h3 { align-self: flex-start; padding: 0.24em 1em; border: 0 !important; border-radius: 999px; line-height: 1.3; background: #141518; color: #fff !important; box-shadow: none; }
  .cv-fmt-modern .cv-sec h3 { background: #2563eb; }
  .cv-fmt-dev .cv-sec h3 { background: #15803d; }
  .cv-fmt-modern .cv-sec h3::before { display: none; }
  .cv-fmt-dev .cv-sec h3::before { opacity: 0.8; }

  /* job descriptions as bullets */
  .cv-item .cv-list { list-style: disc; padding-left: 1.3em; }
  .cv-item .cv-list li { display: list-item; padding-left: 0.15em; }
  .cv-item .cv-list li::marker { color: #141518; font-size: 0.9em; }

  .cv-logo.is-lg { width: 1.3em; height: 1.3em; padding: 0; }
`;

const PRINT_CSS = `
  @page { size: A4 portrait; margin: 12mm 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; width: 100%; max-height: 273mm; overflow: hidden; background: #fff; color: #141518; font-family: 'Inter Variable', 'Inter', system-ui, -apple-system, sans-serif; }
  .cv-sheet { overflow-wrap: anywhere; --fg: #141518; --ink2: #23272e; --edge: #d4d8de; width: 100%; margin: 0 auto; background: #fff; color: #141518; display: flex; flex-direction: column; gap: 15px; font-size: 10.2pt; line-height: 1.4; }
  .cv-doc-head { display: flex; flex-direction: column; gap: 3px; }
  .cv-doc-head h2 { margin: 0; font-size: 21pt; line-height: 1.12; letter-spacing: -0.02em; color: #141518; }
  .cv-role { margin: 0; font-size: 10.5pt; color: #23272e; }
  .cv-contact { display: flex; flex-wrap: wrap; gap: 4px 15px; margin-top: 3px; font-size: 9.5pt; color: #23272e; }
  .cv-contact a { display: inline-flex; align-items: center; gap: 4px; color: inherit; text-decoration: none; }
  .cv-contact svg { width: 11px; height: 11px; flex: none; }
  .cv-org-line { display: flex; align-items: center; flex-wrap: wrap; gap: 1px 5px; flex: 1; min-width: 0; }
  .cv-logo { width: 14px; height: 14px; object-fit: contain; border-radius: 3px; padding: 1px; background: #141518; flex: none; }
  .cv-proj-title { display: inline-flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
  .cv-inline-link { font-size: 8.2pt; font-weight: 500; color: #2563eb; text-decoration: none; }
  .cv-sec { display: flex; flex-direction: column; gap: 6px; break-inside: avoid; }
  .cv-sec h3 { margin: 0; font-size: 9.4pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #23272e; border-bottom: none; padding-bottom: 0; }
  .cv-para { margin: 0; font-size: 9.9pt; line-height: 1.44; }
  .cv-item { display: flex; flex-direction: column; gap: 2px; font-size: 9.9pt; break-inside: avoid; min-width: 0; }
  .cv-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .cv-meta { font-size: 9pt; color: #23272e; white-space: nowrap; flex: none; text-align: right; }
  .cv-sub { font-size: 9.4pt; color: #23272e; }
  .cv-note { font-size: 9pt; color: #23272e; }
  .cv-list { margin: 2px 0 0; padding-left: 16px; display: flex; flex-direction: column; gap: 2.5px; font-size: 9.5pt; line-height: 1.38; }
  .cv-ach-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 16px; }
  .cv-exp-list, .cv-edu-list { display: flex; flex-direction: column; gap: 8px; }
  .cv-skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 20px; }
  .cv-proj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; }
  .cv-proj-card { display: flex; flex-direction: column; gap: 2px; break-inside: avoid; }
  .cv-sep { color: #9ca3af; }
  .cv-skill-row { font-size: 9.2pt; line-height: 1.38; }
  .cv-sheet > .cv-sec > div:not(.cv-skills-grid):not(.cv-proj-grid) { display: flex; flex-direction: column; gap: 7px; }

${FORMAT_CSS}`;

/** Popup CV modal with a role tailorer dropdown, 7 standard software-engineer formats, and strict 1-page A4 PDF printing. */
export default function CvModal({isOpen, onClose}: {isOpen: boolean; onClose: () => void}) {
  const [view, setView] = useState<CvFormat | 'original'>('original');
  const original = view === 'original';
  const format: CvFormat = original ? 'ats' : view;
  const setFormat = setView;
  const [roleId, setRoleId] = useState<CvRoleId>('default');
  const [editing, setEditing] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const role = ROLE_PRESETS.find((r) => r.id === roleId) ?? ROLE_PRESETS[0];
  const activeRole = role.id === 'default'
    ? {...role, headline: profile.role.replace(/\s*·\s*Generalist\b/gi, '').trim(), summary: firstSentence(profile.summary)}
    : role;
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const printOnePage = () => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.left = '-9999px';
    iframe.style.top = '0';
    iframe.style.width = '182mm'; // the printable width of A4 with the 14mm side margins, so the layout seen here is the one printed
    iframe.style.height = '276mm';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const clone = sheet.cloneNode(true) as HTMLElement;
    clone.classList.remove('is-editing');
    clone.removeAttribute('contenteditable');
    clone.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'));
    const doc = iframe.contentDocument!;
    doc.open();
    doc.write(`<!doctype html><html><head><base href="${location.origin}/"><meta charset="utf-8"><title>${profile.name} - ${role.label} CV</title><style>${PRINT_CSS}</style></head><body class="cv-fmt-${format}">${clone.outerHTML}</body></html>`);
    doc.close();

    // Measure at real A4 printable box (186mm × 276mm) and iteratively fit strictly inside 1 page
    const run = () => {
      const target = doc.querySelector<HTMLElement>('.cv-sheet');
      const maxH = doc.documentElement.clientHeight - 4;
      if (target && maxH > 0) {
        let ratio = 1;
        while (target.getBoundingClientRect().height > maxH && ratio > 0.5) {
          ratio = +(ratio - 0.03).toFixed(3);
          target.style.zoom = String(ratio);
          // zoom shrinks the box too: give the width back, in px and 2px short, so the right edge can never be cut
          target.style.width = `${doc.body.clientWidth / ratio - 2}px`;
        }
      }
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 1500);
    };
    setTimeout(run, 180);
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }} width={1020} padding={0}>
      <div className={`cv-modal cv-fmt-${format}`} data-lenis-prevent>
        <style>{FORMAT_CSS}</style>
        <div className="cv-toolbar">
          <div className="cv-toolbar-left">
            {!original && <select
              className="cv-role-select"
              aria-label="Tailor CV for role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value as CvRoleId)}
            >
              {ROLE_PRESETS.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>}
            <div className="cv-switcher" role="tablist" aria-label="CV format">
              <button type="button" role="tab" aria-selected={original} className={'cv-tab' + (original ? ' is-on' : '')} onClick={() => setView('original')}>Original</button>
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={view === f.id}
                  className={'cv-tab' + (view === f.id ? ' is-on' : '')}
                  onClick={() => setFormat(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <HStack gap={2} align="center" className="cv-actions">
            {original ? (
              <a className="cv-btn" href={cvUrl(profile.cv || '')} target="_blank" rel="noreferrer">
                <Icon icon={ArrowTopRightOnSquareIcon} size="sm" color="inherit" />
                <span>Open</span>
              </a>
            ) : (
              <button type="button" className="cv-btn" onClick={printOnePage}>
                <Icon icon={PrinterIcon} size="sm" color="inherit" />
                <span>Print / PDF</span>
              </button>
            )}
            <button type="button" className="cv-close" aria-label="Close CV" onClick={onClose}>
              <XMarkIcon />
            </button>
          </HStack>
        </div>

        <div className="cv-body">
          {original ? (
            <div className="cv-original">
              <iframe title="Original CV" src={`${cvUrl(profile.cv || '')}#view=FitH`} />
              <p className="cv-original-note">
                <a className="cv-btn" href={cvUrl(profile.cv || '')} download><Icon icon={ArrowDownTrayIcon} size="sm" color="inherit" /><span>Download PDF</span></a>
                <span>Can't see it above? Open or download the PDF.</span>
              </p>
            </div>
          ) : (
          <div className="cv-sheet-wrap">
            <div className="cv-edit-tools">
                {editing && (
                  <button type="button" className="cv-btn" onClick={() => setResetTick((t) => t + 1)} title="Reset edits to portfolio content">
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  className={'cv-btn' + (editing ? ' is-editing' : '')}
                  onClick={() => setEditing((v) => !v)}
                  aria-pressed={editing}
                >
                  <Icon icon={editing ? CheckIcon : PencilSquareIcon} size="sm" color="inherit" />
                  <span>{editing ? 'Done' : 'Edit'}</span>
                </button>
              <button type="button" className="cv-btn" onClick={printOnePage} title="Opens the print dialog: choose Save as PDF">
                <Icon icon={ArrowDownTrayIcon} size="sm" color="inherit" />
                <span>Download</span>
              </button>
            </div>
          <div
            key={`${roleId}:${resetTick}`}
            ref={sheetRef}
            className={`cv-sheet cv-fmt-${format}${editing ? ' is-editing' : ''}`}
            contentEditable={editing}
            suppressContentEditableWarning
          >
            <header className="cv-doc-head">
              <h2>{profile.name}</h2>
              <p className="cv-role">{activeRole.headline}</p>
              <ContactLine />
            </header>

            <SummarySec summary={activeRole.summary} />
            <SkillsSec role={activeRole} />
            <ExperienceSec />
            <ProjectsSec role={activeRole} />
            <EducationSec />
            <AchievementsSec />
          </div>
          </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
