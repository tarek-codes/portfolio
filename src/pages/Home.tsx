import {hobbyIcon, hobbyColor} from '../hobby-icons';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Button} from '@astryxdesign/core/Button';
import {Link} from '@astryxdesign/core/Link';
import {Token} from '@astryxdesign/core/Token';
import {Badge} from '@astryxdesign/core/Badge';
import {Link as RouterLink, useNavigate} from 'react-router-dom';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {profile, about, experience, education, projects, skills, achievements} from '../content';
import {Logo, Section, BulletList, SkillPill, toneStyle} from '../ui';
import {Icon} from '@astryxdesign/core/Icon';
import {brandIcons, skillIcons} from '../icons';
import {CalendarDaysIcon, XMarkIcon, MapPinIcon, ComputerDesktopIcon, DocumentTextIcon, UserCircleIcon, BriefcaseIcon, AcademicCapIcon, RectangleStackIcon, WrenchScrewdriverIcon, TrophyIcon, PuzzlePieceIcon, CodeBracketIcon, ServerStackIcon, CpuChipIcon, LanguageIcon, CircleStackIcon, Squares2X2Icon, SparklesIcon, CursorArrowRaysIcon} from '@heroicons/react/24/outline';
import CvModal from '../CvModal';
import SnakeGame from '../SnakeGame';

/** an icon for each professional interest, picked by keyword so new interests added in the admin still get one */
const INTEREST_ICONS: [RegExp, typeof CodeBracketIcon][] = [[/full|web|front/i, CodeBracketIcon], [/backend|api/i, ServerStackIcon], [/machine|learning|ai\b/i, CpuChipIcon], [/nlp|language/i, LanguageIcon], [/data/i, CircleStackIcon], [/system|design|architect/i, Squares2X2Icon], [/hack/i, TrophyIcon]];
import FloatingProjects from '../FloatingProjects';
import {PhotoWreath} from '../ForestFlora';

/** the company's own colour as a soft tint with readable text in light and dark mode; falls back to the Experience section colours */
const brandTone = (c?: string) => (c ? {['--bt-solid' as string]: `color-mix(in srgb, ${c} 68%, #000)`, ['--bt-fg' as string]: `light-dark(color-mix(in srgb, ${c} 62%, #000), color-mix(in srgb, ${c} 55%, #fff))`} : toneStyle('experience'));

const PILLS = ['#3b82f6', '#a855f7', '#f97316'];

/** The role line. Hovering over a role highlights it with a coloured pill. */
function Roles({role}: {role: string}) {
  const parts = role.split(' · ');
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1); // -1 = hidden, 0..n-1 = on that role
  const [r, setR] = useState({l: 0, t: 0, w: 0, h: 0});
  const measure = (i: number) => {
    const w = box.current?.querySelectorAll<HTMLElement>('.hero-word')[i];
    if (w) setR({l: w.offsetLeft - 7, t: w.offsetTop - 2, w: w.offsetWidth + 14, h: w.offsetHeight + 4});
  };
  useLayoutEffect(() => measure(0), []);
  return (
    <div ref={box} style={{position: 'relative'}}>
      <span aria-hidden="true" className="hero-pill" style={{left: r.l, top: r.t, width: r.w, height: r.h, opacity: step < 0 ? 0 : 1, background: PILLS[Math.max(step, 0) % PILLS.length]}} />
      <Text type="large" color="secondary" textWrap="balance" className="hero-role">
        {parts.map((p, i) => <span key={i}>{i > 0 && <span className="hero-dot"> · </span>}<span className="hero-word" style={step === i ? {color: '#fff'} : undefined} onMouseEnter={() => { measure(i); setStep(i); }} onMouseLeave={() => setStep(-1)}>{p}</span></span>)}
      </Text>
    </div>
  );
}

/** The portrait with more photos in a deck. A double-click slides the top one off to the bottom of the deck and brings up the next, so every photo comes round again. */
function PhotoStack() {
  const photos = [about.photo, ...(about.morePhotos ?? []).filter(Boolean)];
  const [n, setN] = useState(0);
  const [leaving, setLeaving] = useState<string | null>(null);
  const many = photos.length > 1;
  const drag = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef(0);
  // phones and narrow windows get tap wording; touch devices don't reliably fire dblclick, so taps are timed by hand
  const touchy = window.matchMedia('(pointer: coarse), (max-width: 820px)').matches;
  // a hint on the portrait on page load until the first change
  const [hint, setHint] = useState(many);
  useEffect(() => {
    if (many) setHint(true);
  }, [many]);
  // which way the photo slides on touch screens: 'r' = swiped right (next), 'l' = swiped left (previous)
  const [slide, setSlide] = useState<'l' | 'r' | null>(null);
  const go = (step: 1 | -1) => {
    if (!many) return;
    setHint(false);
    setSlide(touchy ? (step === 1 ? 'r' : 'l') : null);
    setLeaving(photos[n % photos.length]);
    setN((n + step + photos.length) % photos.length);
    setTimeout(() => setLeaving(null), 450);
  };
  const next = () => go(1);
  return (
    <div
      className={`photo-stack${slide ? ` is-slide-${slide}` : ''}`}
      onDoubleClick={() => { if (Date.now() + lastTap.current > 700 || lastTap.current >= 0) next(); }}
      // mouse: press and fling the photo away; touch: swipe it sideways
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const d = drag.current; drag.current = null;
        if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (touchy) {
          // phones: swipe right for the next photo, left for the previous one
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { go(dx > 0 ? 1 : -1); return; }
        } else if (Math.hypot(dx, dy) > 60) { next(); return; }
        if (e.pointerType === 'touch') {
          const now = Date.now();
          if (now - lastTap.current < 350) { lastTap.current = -Date.now(); next(); } else lastTap.current = now;
        }
      }}
      onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => { if (e.key === 'Enter') next(); }}
      tabIndex={many ? 0 : undefined}
      title={many ? (touchy ? 'Swipe or double-tap for the next photo' : 'Double-click or drag away for the next photo') : undefined}
    >
      <img key={photos[n]} className={`about-photo about-main${n ? ' is-new' : ''}`} src={photos[n]} alt={n ? '' : `Portrait of ${profile.name}`} draggable={false} />
      {hint && <span className="photo-hint" aria-hidden="true"><CursorArrowRaysIcon width={18} height={18} />{touchy ? 'Double-tap' : 'Double-click'} to see next</span>}
      {leaving && <img className="about-photo about-leave" src={leaving} alt="" draggable={false} />}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [school, setSchool] = useState<(typeof education)[number] | null>(null); // the institution whose popup is open
  const [cvOpen, setCvOpen] = useState(false);
  return (
    <>
      <VStack gap={4} style={{paddingBlock: 'var(--hero-pad)'}}>
        <div data-hero onMouseMove={(e) => { const n = e.currentTarget.firstElementChild as HTMLElement; const r = n.getBoundingClientRect(); n.style.setProperty("--mx", (e.clientX - r.left) + "px"); n.style.setProperty("--my", (e.clientY - r.top) + "px"); }}><Heading level={1} type="display-1" textWrap="balance" className="hero-name">
            {/* secret: three quick clicks on the first word open the admin sign-in */}
            <span onClick={(e) => { if (e.detail === 3) navigate('/admin'); }}>{profile.name.split(' ')[0]}</span>{profile.name.slice(profile.name.split(' ')[0].length)}
          </Heading></div>
        <div data-hero>
          <HStack gap={3} wrap="wrap" className="hero-links">
            {profile.links.map((l) => (
              <span key={l.label} className={`brand brand-${l.label.toLowerCase()}`}>
              <Button
                label={l.label}
                variant="secondary"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                icon={brandIcons[l.label as keyof typeof brandIcons] ? <Icon icon={brandIcons[l.label as keyof typeof brandIcons]} size="sm" color="inherit" /> : undefined}
              />
              </span>
            ))}
            <span className="brand brand-cv">
              <Button
                label="CV"
                variant="secondary"
                onClick={() => setCvOpen(true)}
                icon={<Icon icon={DocumentTextIcon} size="sm" color="inherit" />}
              />
            </span>
            <span className="brand brand-setup">
              <Button
                label="My Setup"
                variant="secondary"
                onClick={() => navigate('/setup')}
                icon={<Icon icon={ComputerDesktopIcon} size="sm" color="inherit" />}
              />
            </span>
          </HStack>
        </div>
        <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} />
        <div data-hero><Roles role={profile.role} /></div>
        <div data-hero><Text textWrap="pretty">{profile.summary}</Text></div>
      </VStack>

      <Section id="about" title="About Me" icon={UserCircleIcon}>
        <div data-reveal>
          {/* photo and text sit together, vertically centred; they stack on narrow screens */}
          <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 56}}>
            <div className="photo-wrap" style={{flex: '0 0 auto', maxWidth: '100%', position: 'relative'}}>
              <PhotoStack />
              <PhotoWreath />
            </div>
            <VStack gap={5} style={{flex: '1 1 340px', minWidth: 0, gap: 'var(--text-gap)'}}>
              {about.paragraphs.map((t) => <Text key={t} textWrap="pretty">{t}</Text>)}
              <VStack gap={1.5}>
                <Text color="secondary" size="sm">Professional Interests</Text>
                <HStack gap={1.5} wrap="wrap">
                  {about.interests.map((i) => <Token key={i} label={i} icon={<Icon icon={INTEREST_ICONS.find(([re]) => re.test(i))?.[1] ?? SparklesIcon} size="xsm" color="inherit" />} />)}
                </HStack>
              </VStack>
              <VStack gap={1.5}>
                <Text color="secondary" size="sm">Outside of Work</Text>
                <div className="outside-work-row">
                <HStack gap={1} wrap="wrap" className="outside-work-pills">
                  {about.hobbies.map((h) => {
                    const icon = <Icon icon={hobbyIcon(h.icon)} size="xsm" color="inherit" />;
                    return (
                    h.to?.startsWith('#') ? (
                      <a key={h.label} href={h.to} style={{textDecoration: 'none'}} aria-label={`${h.label}: jump to the section`}>
                        <Badge label={`${h.label} →`} variant={hobbyColor(h.icon)} icon={icon} />
                      </a>
                    ) : h.to ? (
                      <RouterLink key={h.label} to={h.to} style={{textDecoration: 'none'}} aria-label={`${h.label}: open page`}>
                        <Badge label={`${h.label} →`} variant={hobbyColor(h.icon)} icon={icon} />
                      </RouterLink>
                    ) : (
                      <Badge key={h.label} label={h.label} variant={hobbyColor(h.icon)} icon={icon} />
                    ));
                  })}
                </HStack>
                <span className="explore-hint" aria-hidden="true"><i>←</i> Click to explore</span>
                </div>
              </VStack>
            </VStack>
          </div>
        </div>
      </Section>

      <Section id="experience" title="Experience" icon={BriefcaseIcon}>
        <div data-stagger>
          <VStack gap={10}>
            {([['work', 'Work Experience'], ['research', 'Research Experience']] as const).map(([kind, label]) => (
              <div key={kind} data-item>
                <VStack gap={8}>
                  <Text color="secondary" size="sm" weight="semibold">{label}</Text>
                  {experience.filter((e) => e.kind === kind).map((e) => (
                    <HStack key={e.org} gap={4} align="start">
                      <Logo src={e.logo} name={e.org} bg={e.logoBg} initials={e.initials} />
                      <VStack gap={2} width="100%">
                        <HStack justify="between" wrap="wrap" gap={2}>
                          <Text weight="semibold">{e.role}</Text>
                          <span style={{...brandTone(e.brand), color: e.brand ? 'var(--bt-fg)' : 'var(--pill-fg)', fontWeight: 600}}>{e.when}</span>
                        </HStack>
                        <HStack gap={2} align="center" wrap="wrap">
                          <span style={{...brandTone(e.brand), background: e.brand ? 'var(--bt-solid)' : 'var(--pill-bg)', color: e.brand ? '#fff' : 'var(--pill-fg)', borderRadius: 8, padding: '2px 10px', fontWeight: 600}}>{e.org}</span>
                          <Text color="secondary">· {e.where}</Text>
                        </HStack>
                        {e.points.length > 0 && <BulletList items={e.points} />}
                      </VStack>
                    </HStack>
                  ))}
                </VStack>
              </div>
            ))}
          </VStack>
        </div>
      </Section>

      <Section id="education" title="Education" icon={AcademicCapIcon}>
        <div data-stagger>
          <VStack gap={10}>
            {education.map((e) => (
              <div key={e.school} data-item>
                <HStack gap={4} align="start">
                  <Logo src={e.logo} name={e.school} bg={e.logoBg} initials={e.initials} />
                  <VStack gap={2} width="100%">
                    <HStack justify="between" wrap="wrap" gap={2}>
                      <Text weight="semibold">{e.degree}</Text>
                      <Text color="secondary">{e.when}</Text>
                    </HStack>
                    <Text>
                      {e.bio || e.image ? (
                        <button type="button" className="inst-name" onClick={() => setSchool(e)} aria-haspopup="dialog" aria-label={`${e.school}: show location and bio`}>{e.school}</button>
                      ) : e.school}{' '}
                      <Text color="secondary">· {e.where}</Text>
                    </Text>
                    {e.note && <Text textWrap="pretty">{e.note}</Text>}
                  </VStack>
                  {e.image && (
                    <button type="button" className="inst-thumb" onClick={() => setSchool(e)} aria-haspopup="dialog" aria-label={`${e.school}: show location and bio`}>
                      <img src={e.image} alt={e.imageAlt ?? e.school} loading="lazy" />
                    </button>
                  )}
                </HStack>
              </div>
            ))}
          </VStack>
        </div>
        <Dialog isOpen={Boolean(school)} onOpenChange={(open) => { if (!open) setSchool(null); }} width={600} padding={0}>
          {school && (
            <div className="inst-card">
              <div className="inst-hero">
                {school.image && <img src={school.image} alt={school.imageAlt ?? school.school} />}
                <div className="inst-hero-shade" />
                <button type="button" className="inst-close" aria-label="Close" onClick={() => setSchool(null)}><XMarkIcon /></button>
                <div className="inst-hero-text">
                  <h3>{school.school}</h3>
                </div>
              </div>
              <div className="inst-body">
                <HStack gap={2} wrap="wrap">
                  {school.when && <Badge label={school.when} variant="neutral" icon={<Icon icon={CalendarDaysIcon} size="xsm" color="inherit" />} />}
                  <Badge label={school.degree} variant="neutral" icon={<Icon icon={AcademicCapIcon} size="xsm" color="inherit" />} />
                  <Badge label={school.location ?? school.where} variant="neutral" icon={<Icon icon={MapPinIcon} size="xsm" color="inherit" />} />
                </HStack>
                {school.bio && <Text textWrap="pretty" size="lg">{school.bio}</Text>}
                <a className="inst-map" href={school.lat !== undefined && school.lon !== undefined ? `https://www.google.com/maps/search/?api=1&query=${school.lat},${school.lon}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${school.school}, ${school.location ?? school.where}`)}`} target="_blank" rel="noreferrer">
                  <Icon icon={MapPinIcon} size="sm" color="inherit" /> Open in Google Maps <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          )}
        </Dialog>
      </Section>

      <Section id="projects" title="Projects" icon={RectangleStackIcon}>
        <FloatingProjects projects={projects} />
      </Section>

      <Section id="skills" title="Skills" icon={WrenchScrewdriverIcon}>
        <div data-stagger>
          <VStack gap={6}>
            {skills.map((s) => (
              <div key={s.group} data-item>
                <VStack gap={3}>
                  <Text color="secondary" size="sm">{s.group}</Text>
                  <HStack gap={1.5} wrap="wrap">
                    {s.items.map((i) => <SkillPill key={i} name={i} icon={skillIcons[i]} />)}
                  </HStack>
                </VStack>
              </div>
            ))}
          </VStack>
        </div>
      </Section>

      <Section id="achievements" title="Achievements & Certificates" icon={TrophyIcon}>
        <VStack gap={10}>
          {(['Hackathons', 'Certifications', 'Training'] as const).map((group) => {
            const items = achievements.filter((a) => ((a as {group?: string}).group ?? 'Certifications') === group);
            if (!items.length) return null;
            return (
              <VStack gap={3} key={group}>
                <div data-reveal><Heading level={3} weight="semibold">{group}</Heading></div>
                <div data-stagger style={{display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))'}}>
                  {items.map((a) => (
                    <div key={a.title} data-item style={{border: '1px solid var(--edge)', borderRadius: 12, padding: 16}}>
                      <VStack gap={3}>
                        <VStack gap={0.5}>
                          {a.href
                            ? <Link href={a.href} isExternalLink color="primary" hasUnderline weight="semibold">{a.title}</Link>
                            : <Text weight="semibold">{a.title}</Text>}
                          {a.note && <Text color="secondary">{a.note}</Text>}
                        </VStack>
                        {a.image && (
                          <a href={a.imageHref ?? a.href} target="_blank" rel="noopener noreferrer" style={{display: 'block'}}>
                            <img
                              src={a.image}
                              alt={a.imageAlt}
                              loading="lazy"
                              style={{width: '100%', borderRadius: 8, display: 'block'}}
                            />
                          </a>
                        )}
                      </VStack>
                    </div>
                  ))}
                </div>
              </VStack>
            );
          })}
        </VStack>
      </Section>

      <Section id="snake" title="Play Snake" icon={PuzzlePieceIcon}>
        <SnakeGame />
      </Section>
    </>
  );
}
