import {useEffect, useRef, useState, type PointerEvent as RPointerEvent} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import {useAnimationFrame, useInView} from 'motion/react';
import {ReducedMotionConfig, useShouldReduceMotion} from '@animate-ui/react/utils/motion';
import {Card} from '@astryxdesign/core/Card';
import {VStack} from '@astryxdesign/core/VStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {RectangleStackIcon} from '@heroicons/react/24/outline';
import type {Project} from './content';
import {ProjectHero, toneStyle} from './ui';
import {TitleSprout} from './ForestFlora';
import './floating-projects.css';

const PAGE_SIZE = 9; // 3 x 3 grid

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

function usePageVisible(): boolean {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  return visible;
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="orbit-pagination" aria-label="Project pages">
      <button
        type="button"
        className="orbit-page-btn"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        aria-label="Previous project page">
        ←
      </button>
      {Array.from({length: totalPages}, (_, idx) => (
        <button
          key={idx}
          type="button"
          className="orbit-page-btn"
          aria-current={idx === page ? 'true' : undefined}
          aria-label={`Page ${idx + 1}`}
          onClick={() => onChange(idx)}>
          {String(idx + 1).padStart(2, '0')}
        </button>
      ))}
      <button
        type="button"
        className="orbit-page-btn"
        disabled={page === totalPages - 1}
        onClick={() => onChange(page + 1)}
        aria-label="Next project page">
        →
      </button>
    </nav>
  );
}

/**
 * Circular 3D orbital floating cards that smoothly morph into a 3 x 3 paginated grid on scroll.
 * Driven in a single requestAnimationFrame loop with direct DOM transform updates to prevent scroll jitter.
 */
let swipeFrom: { x: number; y: number } | null = null;

function OrbitToGrid({projects}: {projects: Project[]}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stickyTitleRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const paginationRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const inView = useInView(wrapRef, {amount: 0.02});
  const pageVisible = usePageVisible();
  const reduce = useShouldReduceMotion();
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const isDesktop = useMediaQuery('(min-width: 901px)');

  const [page, setPage] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Mutable animation state (no 60fps React re-renders)
  const hoveredRef = useRef<number | null>(null);
  const pageRef = useRef(0);
  const targetTRef = useRef(0);
  const currentTRef = useRef(0);
  const angleRef = useRef(0);
  const hoverWeightsRef = useRef<number[]>(projects.map(() => 0));
  const inGridRef = useRef(false);

  pageRef.current = page;

  // Cards on other pages are inert once the grid has formed. Done on the DOM, not React state, so crossing the threshold never re-renders (and hitches) mid-morph.
  const applyGridState = () => {
    const pStart = pageRef.current * PAGE_SIZE;
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const hidden = inGridRef.current && !(i >= pStart && i < pStart + PAGE_SIZE);
      el.style.pointerEvents = hidden ? 'none' : 'auto';
      if (hidden) { el.setAttribute('aria-hidden', 'true'); el.setAttribute('inert', ''); } else { el.removeAttribute('aria-hidden'); el.removeAttribute('inert'); }
    });
  };
  useEffect(applyGridState, [page]);

  useEffect(() => {
    const updateScroll = () => {
      const el = wrapRef.current;
      const sticky = stickyRef.current;
      if (!el || !sticky || !isDesktop || reduce) {
        if (sticky) sticky.style.transform = '';
        targetTRef.current = 1;
        return;
      }
      const rect = el.getBoundingClientRect();
      const stickyH = Math.max(720, window.innerHeight - 48);
      const maxTravel = Math.max(1, rect.height - stickyH);
      const yOffset = Math.min(maxTravel, Math.max(0, 52 - rect.top));
      sticky.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
      const raw = Math.min(1, Math.max(0, yOffset / (maxTravel * 0.72)));
      targetTRef.current = easeInOutCubic(raw);
    };

    updateScroll();
    document.addEventListener('scroll', updateScroll, {capture: true, passive: true});
    window.addEventListener('resize', updateScroll, {passive: true});
    return () => {
      document.removeEventListener('scroll', updateScroll, {capture: true});
      window.removeEventListener('resize', updateScroll);
    };
  }, [isDesktop, reduce]);

  const count = projects.length;
  const totalPages = Math.ceil(count / PAGE_SIZE);
  const pageStart = page * PAGE_SIZE;
  const pageEnd = pageStart + PAGE_SIZE;

  useAnimationFrame((_time, deltaMs) => {
    if (reduce || !isDesktop) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    const damp = 1 - Math.exp(-11 * dt);
    const hoverDamp = 1 - Math.exp(-13 * dt);

    // Smoothly interpolate scroll morph progress
    const t = lerp(currentTRef.current, targetTRef.current, damp);
    currentTRef.current = Math.abs(t - targetTRef.current) < 0.0005 ? targetTRef.current : t;

    const gridFlag = currentTRef.current > 0.65;
    if (gridFlag !== inGridRef.current) {
      inGridRef.current = gridFlag;
      applyGridState();
    }

    // Advance orbit angle only when visible, in view, not hovered, and not settled in grid
    const hovered = hoveredRef.current;
    if (inView && pageVisible && hovered === null && currentTRef.current < 0.85) {
      angleRef.current = (angleRef.current + dt * 0.13) % (Math.PI * 2);
    }

    const pStart = pageRef.current * PAGE_SIZE;
    const pEnd = pStart + PAGE_SIZE;
    const rx = 365;
    const ry = 215;

    for (let i = 0; i < count; i++) {
      const cardEl = cardRefs.current[i];
      if (!cardEl) continue;

      const hwTarget = hovered === i ? 1 : 0;
      const hw = lerp(hoverWeightsRef.current[i] ?? 0, hwTarget, hoverDamp);
      hoverWeightsRef.current[i] = hw;

      const theta = (i / count) * Math.PI * 2 + angleRef.current;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      // Orbit pose (uniform card size)
      const orbitX = cos * rx;
      const bob = Math.sin(angleRef.current * 3 + i * 1.1) * 7 * (1 - currentTRef.current);
      const orbitY = sin * ry + bob;
      const orbitTiltY = -cos * 12;
      const orbitTiltX = sin * 7;
      const orbitTiltZ = cos * 3.5;

      // 3x3 grid pose with clear horizontal & vertical gaps
      const onCurrentPage = i >= pStart && i < pEnd;
      const slot = onCurrentPage ? i - pStart : i % PAGE_SIZE;
      const col = slot % 3;
      const row = Math.floor(slot / 3);
      const gridX = (col - 1) * 260;
      const gridY = (row - 1) * 228;

      // Base morphed pose (orbit -> grid)
      const baseX = lerp(orbitX, gridX, currentTRef.current);
      const baseY = lerp(orbitY, gridY, currentTRef.current);
      const baseTiltX = lerp(orbitTiltX, 0, currentTRef.current);
      const baseTiltY = lerp(orbitTiltY, 0, currentTRef.current);
      const baseTiltZ = lerp(orbitTiltZ, 0, currentTRef.current);

      // Gentle in-place hover lift without moving to center or blurring background
      const x = baseX;
      const y = baseY - hw * 8;
      const tiltX = lerp(baseTiltX, 0, hw);
      const tiltY = lerp(baseTiltY, 0, hw);
      const tiltZ = lerp(baseTiltZ, 0, hw);
      const scale = lerp(1, 1.05, hw);

      const pageOpacity = onCurrentPage ? 1 : Math.max(0, 1 - currentTRef.current * 1.6);
      const zIndex = hw > 0.15 ? 60 : gridFlag ? (onCurrentPage ? 15 : 1) : Math.round((sin + 1) * 20) + 10;

      cardEl.style.zIndex = String(zIndex);
      cardEl.style.opacity = pageOpacity.toFixed(3);
      cardEl.style.visibility = pageOpacity < 0.01 ? 'hidden' : 'visible';
      cardEl.style.filter = 'none';
      cardEl.style.transform = `perspective(1000px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg) rotateZ(${tiltZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    }

    if (glowRef.current) {
      glowRef.current.style.opacity = String((1 - currentTRef.current * 0.65).toFixed(3));
    }
    if (centerRef.current) {
      const centerOp = Math.max(0, 1 - currentTRef.current * 1.8);
      centerRef.current.style.opacity = centerOp.toFixed(3);
    }
    if (stickyTitleRef.current) {
      stickyTitleRef.current.style.opacity = Math.max(0, (currentTRef.current - 0.55) / 0.35).toFixed(3);
    }
    if (paginationRef.current) {
      const pagOp = Math.max(0, (currentTRef.current - 0.65) / 0.35);
      paginationRef.current.style.opacity = pagOp.toFixed(3);
      paginationRef.current.style.pointerEvents = currentTRef.current > 0.7 ? 'auto' : 'none';
    }
  });

  const hoveredProject = hoveredIdx !== null ? projects[hoveredIdx] : null;

  // swipe the phone grid left/right for the next/previous page
  const swipe = {
    onPointerDown: (e: RPointerEvent) => { swipeFrom = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e: RPointerEvent) => {
      const s = swipeFrom; swipeFrom = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) {
        const p = Math.min(totalPages - 1, Math.max(0, page + (dx < 0 ? 1 : -1)));
        if (p !== page) handlePageChange(p);
      }
    },
  };

  const handlePageChange = (nextPage: number) => {
    hoveredRef.current = null;
    setHoveredIdx(null);
    setPage(nextPage);
  };

  if (reduce) {
    const slice = projects.slice(pageStart, pageEnd);
    return (
      <div ref={wrapRef}>
        <div className="orbit-mobile-grid" {...swipe}>
          {slice.map((p) => (
            <RouterLink key={p.slug} to={`/projects/${p.slug}`} className="orbit-link">
              <div className="orbit-card-shell">
                <Card padding={3}>
                  <VStack gap={2}>
                    <ProjectHero project={p} />
                    <VStack gap={0.5}>
                      <Heading level={3} weight="semibold">{p.name}</Heading>
                      <Text color="secondary" size="sm">{p.kind}</Text>
                    </VStack>
                    <Text textWrap="pretty" size="sm">{p.summary}</Text>
                  </VStack>
                </Card>
              </div>
            </RouterLink>
          ))}
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="orbit-scroll-wrap">
      <div
        ref={stickyRef}
        className="orbit-sticky"
        onMouseLeave={canHover ? () => { hoveredRef.current = null; setHoveredIdx(null); } : undefined}
      >
        <div ref={stickyTitleRef} className="orbit-sticky-title" style={{opacity: 0}}>
          <div className="sec-pill" style={toneStyle('projects')}>
            <Icon icon={RectangleStackIcon} size="lg" color="inherit" />
            <Heading level={2} type="display-3" color="inherit">Projects</Heading>
            <TitleSprout />
          </div>
        </div>
        <div className="orbit-stage">
          <div ref={glowRef} aria-hidden="true" className="orbit-glow" />

          <div ref={centerRef} className={`orbit-center${hoveredProject ? ' is-highlighted' : ''}`} aria-live="polite">
            <VStack gap={1} align="center">
              {hoveredProject ? (
                <>
                  <Heading level={3} type="display-3" textWrap="balance" className="orbit-center-title">
                    {hoveredProject.name}
                  </Heading>
                  <Text color="secondary" size="sm" textWrap="balance">
                    {hoveredProject.tagline ?? hoveredProject.kind}
                  </Text>
                </>
              ) : (
                <>
                  <Heading level={3} type="display-3" textWrap="balance">
                    Hover a project
                  </Heading>
                  <Text color="secondary" size="sm" textWrap="balance">
                    {`${count} projects · scroll for 3×3 grid`}
                  </Text>
                </>
              )}
            </VStack>
          </div>

          <div style={{position: 'absolute', inset: 0}}>
            {projects.map((p, i) => {
              return (
                <div
                  key={p.slug}
                  ref={(el) => { cardRefs.current[i] = el; }}
                  className="orbit-card-wrap"
                  onMouseEnter={canHover ? () => { hoveredRef.current = i; setHoveredIdx(i); } : undefined}
                  onMouseLeave={canHover ? () => { if (hoveredRef.current === i) { hoveredRef.current = null; setHoveredIdx(null); } } : undefined}
                  onFocusCapture={(e) => {
                    if ((e.target as HTMLElement).matches(':focus-visible')) {
                      hoveredRef.current = i;
                      setHoveredIdx(i);
                    }
                  }}
                  onBlurCapture={() => {
                    if (hoveredRef.current === i) {
                      hoveredRef.current = null;
                      setHoveredIdx(null);
                    }
                  }}
                >
                  <RouterLink to={`/projects/${p.slug}`} className="orbit-link" aria-label={`${p.name} — ${p.kind}`}>
                    <div className="orbit-card-shell">
                      <Card padding={2}>
                        <VStack gap={2}>
                          <ProjectHero project={p} />
                          <VStack gap={0.5}>
                            <Heading level={3} weight="semibold">
                              {p.name}
                            </Heading>
                            <Text color="secondary" size="sm">
                              {p.tagline ?? p.kind}
                            </Text>
                          </VStack>
                        </VStack>
                      </Card>
                    </div>
                  </RouterLink>
                </div>
              );
            })}
          </div>
        </div>

        <div ref={paginationRef} className="orbit-desktop-pagination" style={{opacity: 0, pointerEvents: 'none'}}>
          <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
        </div>

        <div className="orbit-mobile-wrap">
          <div className="orbit-mobile-grid" {...swipe}>
            {projects.slice(pageStart, pageEnd).map((p) => (
              <RouterLink key={p.slug} to={`/projects/${p.slug}`} className="orbit-link">
                <div className="orbit-card-shell">
                  <Card padding={3}>
                    <VStack gap={2}>
                      <ProjectHero project={p} />
                      <VStack gap={0.5}>
                        <Heading level={3} weight="semibold">
                          {p.name}
                        </Heading>
                        <Text color="secondary" size="sm">
                          {p.tagline ?? p.kind}
                        </Text>
                      </VStack>
                      <Text textWrap="pretty" size="sm">
                        {p.summary}
                      </Text>
                    </VStack>
                  </Card>
                </div>
              </RouterLink>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
        </div>
      </div>
    </div>
  );
}

export default function FloatingProjects({projects}: {projects: Project[]}) {
  return (
    <ReducedMotionConfig>
      <OrbitToGrid projects={projects} />
    </ReducedMotionConfig>
  );
}
