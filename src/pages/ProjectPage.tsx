import {Link as RouterLink, useNavigate, useParams} from 'react-router-dom';
import {NotFound} from './ErrorPage';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {Token} from '@astryxdesign/core/Token';
import {Carousel} from '@astryxdesign/core/Carousel';
import {projects} from '../content';
import {InformationCircleIcon, ExclamationTriangleIcon, CpuChipIcon, SparklesIcon, ComputerDesktopIcon, DocumentTextIcon, ArrowRightIcon, ArrowLeftIcon} from '@heroicons/react/24/outline';
import {Section, ProjectHero, BulletList} from '../ui';

export default function ProjectPage() {
  const {slug} = useParams();
  const navigate = useNavigate();
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return <NotFound />;
  const p = projects[i];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  return (
    <>
      <VStack gap={4} paddingBlock={4}>
        <div data-hero>
          <RouterLink to="/#projects" style={{color: 'inherit'}}>
            <Text color="secondary">← Projects</Text>
          </RouterLink>
        </div>
        <div data-hero><Text color="secondary">{p.kind}</Text></div>
        <div data-hero><Heading level={1} type="display-1" textWrap="balance">{p.name}</Heading></div>
        <div data-hero><Text type="large" color="secondary" textWrap="balance">{p.summary}</Text></div>
        <div data-hero>
          <HStack gap={3} wrap="wrap">
            {p.live && <Button label="Visit Live Site" variant="primary" href={p.live} target="_blank" rel="noopener noreferrer" />}
            {p.code && <Button label="View Code" variant="secondary" href={p.code} target="_blank" rel="noopener noreferrer" />}
          </HStack>
        </div>
      </VStack>

      <div data-hero className="proj-hero"><ProjectHero project={p} /></div>

      <Section id="overview" title="Overview" icon={InformationCircleIcon}>
        <VStack gap={4}>
          <Text textWrap="pretty">{p.overview}</Text>
        </VStack>
      </Section>

      {p.problem && (
        <Section id="problem" title="Problem Statement" icon={ExclamationTriangleIcon}>
          <div data-reveal><Text textWrap="pretty">{p.problem}</Text></div>
        </Section>
      )}

      {p.stack.length > 0 && (
        <Section id="stack" title="Tech Stack" icon={CpuChipIcon}>
          <div data-reveal>
            <HStack gap={1.5} wrap="wrap">
              {p.stack.map((s) => <Token key={s} label={s} />)}
            </HStack>
          </div>
        </Section>
      )}

      <Section id="highlights" title="Highlights" icon={SparklesIcon}>
        <div data-reveal><BulletList items={p.highlights} /></div>
      </Section>

      {p.shots && p.shots.length > 1 && (
        <Section id="pages" title="Live Pages" icon={ComputerDesktopIcon}>
          <div data-reveal>
            <Carousel aria-label={`${p.name} pages`} gap={4} hasSnap hasLoop>
              {p.shots.map((w) => (
                <div key={w.src} style={{width: 'min(560px, 85vw)', flex: 'none'}}>
                  <VStack gap={2}>
                    <div style={{border: '1px solid var(--edge)', borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10'}}>
                      <img src={w.src} alt={`${p.name} ${w.page} page`} loading="lazy"
                        style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
                    </div>
                    <HStack justify="between" gap={2}>
                      <Text weight="semibold">{w.page}</Text>
                      <Link href={w.href} isExternalLink color="primary" hasUnderline>Visit</Link>
                    </HStack>
                  </VStack>
                </div>
              ))}
            </Carousel>
          </div>
        </Section>
      )}

      {p.docs && p.docs.length > 0 && (
        <Section id="docs" title="Documents" icon={DocumentTextIcon}>
          <div data-reveal>
            <VStack gap={3} align="start">
              {p.docs.map((d) => (
                <Link key={d.href} href={d.href} isExternalLink target="_blank" rel="noopener noreferrer" color="primary" hasUnderline>
                  {d.label}
                </Link>
              ))}
            </VStack>
          </div>
        </Section>
      )}

      <VStack gap={6} as="section" id="next" style={{marginTop: 56}}>
        <div data-reveal><Divider /></div>
        <VStack gap={4}>
          <HStack justify="between" align="start" gap={4} wrap="wrap">
            <VStack gap={1} align="start">
              <Button label="Previous Project" variant="secondary" icon={<ArrowLeftIcon />} onClick={() => navigate(`/projects/${prev.slug}`)} />
              <Text color="secondary">{prev.name}</Text>
            </VStack>
            <VStack gap={1} align="end">
              <Button label="Next Project" variant="secondary" endContent={<ArrowRightIcon />} onClick={() => navigate(`/projects/${next.slug}`)} />
              <Text color="secondary">{next.name}</Text>
            </VStack>
          </HStack>
          <HStack justify="center">
            <Button label="Main Page" variant="primary" onClick={() => navigate('/')} />
          </HStack>
        </VStack>
      </VStack>
    </>
  );
}
