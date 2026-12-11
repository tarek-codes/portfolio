import {useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Card} from '@astryxdesign/core/Card';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {Token} from '@astryxdesign/core/Token';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {travel, playlists, favartists, favgenres, favsongs, listened, nowplaying, favalbums, type Song, watched, games, learning, memes, type Place, type Spot} from '../content';
import {DISTRICTS} from '../bd-map';
import TravelMap from '../TravelMap';
import {Section} from '../ui';
import {InterestShell} from './shell';
import {SpeakerWaveIcon, RectangleStackIcon, MicrophoneIcon, TagIcon, HeartIcon, ClockIcon, MusicalNoteIcon, FilmIcon, TvIcon, PuzzlePieceIcon, LightBulbIcon, FaceSmileIcon} from '@heroicons/react/24/outline';

/* ---------------- Travelling ---------------- */

const ink = (pct: number) => `color-mix(in srgb, var(--fg) ${pct}%, transparent)`;
const VISITED = 'light-dark(#10b981, #34d399)'; // legend and progress bar
const VISITED_TEXT = 'light-dark(#047857, #34d399)'; // the same green, deep enough to read as text on the white page

export function TravelPage() {
  const [focus, setFocus] = useState<string | null>(null); // the place the map is zoomed on
  const [spot, setSpot] = useState<string | null>(null); // a spot being pointed at
  const [hover, setHover] = useState<string | null>(null); // a district being pointed at
  const [factSpot, setFactSpot] = useState<{place: Place; spot: Spot} | null>(null); // the spot whose popup (fact + hero image) is open
  const openSpot = (p: Place, sp: Spot) => { if (sp.fact) setFactSpot({place: p, spot: sp}); };
  const mapBox = useRef<HTMLDivElement | null>(null);

  // every district that has a place or a spot in it
  const visited = useMemo(() => {
    const set = new Set<string>();
    travel.forEach((p) => { if (p.district) set.add(p.district); p.spots.forEach((s) => s.district && set.add(s.district)); });
    return set;
  }, [travel.length, travel.map((p) => p.district + p.spots.map((s) => s.district).join()).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoomTo = (id: string | null) => {
    setFocus(id);
    setSpot(null);
    // the list sits below the map: if the map has scrolled out of view, bring it back so the zoom is seen
    const box = mapBox.current?.getBoundingClientRect();
    if (id && box && (box.top < 0 || box.bottom > window.innerHeight)) mapBox.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
  };

  const pickDistrict = (name: string) => {
    const p = travel.find((x) => x.district === name) ?? travel.find((x) => x.spots.some((s) => s.district === name));
    if (p) zoomTo(p.id);
  };

  const zoomed = focus !== null;
  const place = travel.find((p) => p.id === focus);
  const count = visited.size;

  return (
    <InterestShell
      title="Travelling"
      intro="I love getting out of Dhaka. This map colours in the districts of Bangladesh I have visited.">
      <div data-reveal>
        <VStack gap={8}>
          <div style={{maxWidth: 780, width: '100%', marginInline: 'auto'}}>
            {/* the running count, like Unseen Bangladesh */}
            <div style={{marginBottom: 12, maxWidth: 520, marginInline: 'auto'}}>
              <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8}}>
                <span style={{fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', color: VISITED_TEXT}}>{count}</span>
                <span style={{fontSize: 16, color: ink(80)}}>of {DISTRICTS.length} districts visited</span>
              </div>
              <div style={{height: 6, borderRadius: 999, background: ink(10), marginTop: 8, overflow: 'hidden'}} role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={DISTRICTS.length}>
                <div style={{height: '100%', width: `${(count / DISTRICTS.length) * 100}%`, background: VISITED, borderRadius: 999, transition: 'width 0.6s ease'}} />
              </div>
              <div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: 10, fontSize: 13, color: ink(80)}}>
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6}}><i style={{width: 12, height: 12, borderRadius: 4, background: VISITED, display: 'inline-block'}} />Visited ({count})</span>
                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6}}><i style={{width: 12, height: 12, borderRadius: 4, background: ink(9), border: `1px solid ${ink(25)}`, display: 'inline-block'}} />Not yet ({DISTRICTS.length - count})</span>
              </div>
            </div>

            <div ref={mapBox} style={{position: 'relative', scrollMarginTop: 16}}>
              {(place || hover) && (
                <div
                  style={{
                    position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, padding: '6px 14px', borderRadius: 999, whiteSpace: 'nowrap',
                    background: 'var(--fg)', color: 'var(--bg)', fontSize: 13, fontWeight: 600, pointerEvents: 'none',
                  }}>
                  {hover ? `${hover} · ${visited.has(hover) ? 'visited' : 'not yet'}` : `${place!.name} · ${place!.area}`}
                </div>
              )}
              <TravelMap
                places={travel}
                visited={visited}
                focus={place}
                hoverSpot={spot}
                onPickDistrict={pickDistrict}
                onHoverDistrict={setHover}
                onOpenSpot={openSpot}
                onHoverSpot={setSpot}
              />
            </div>
            {zoomed && (
              <div style={{textAlign: 'center', marginTop: 8}}>
                <Button label="Show the whole map" variant="secondary" onClick={() => zoomTo(null)} />
              </div>
            )}
          </div>

          <div style={{width: '100%', maxWidth: 880, marginInline: 'auto'}}>
            <Text color="secondary" size="sm" style={{marginBottom: 10, textAlign: 'center'}}>{place ? 'Tap a spot to see a picture and an interesting fact about it. Tap the place again to go back to the whole map.' : 'Pick a place to zoom in, then tap any spot to see a picture and an interesting fact. You can also tap a green district on the map.'}</Text>
            {/* one compact line per place, so the list stays short however many places are added */}
            <ul style={{listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column'}}>
              {travel.map((p, idx) => {
                const on = focus === p.id;
                return (
                  <li key={p.id} id={`place-${p.id}`} style={{borderTop: `1px solid ${ink(14)}`}}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => zoomTo(on ? null : p.id)}
                      style={{
                        display: 'flex', alignItems: 'baseline', gap: 12, width: '100%', padding: '11px 10px', border: 0, textAlign: 'left',
                        background: on ? ink(8) : 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer', borderRadius: 8,
                        transition: 'background 0.2s ease',
                      }}>
                      <span style={{fontSize: 12, fontWeight: 600, color: ink(80), fontVariantNumeric: 'tabular-nums'}}>{String(idx + 1).padStart(2, '0')}</span>
                      <span style={{fontSize: 17, fontWeight: on ? 700 : 500}}>{p.name}</span>
                      <span style={{marginLeft: 'auto', fontSize: 13, color: ink(82), whiteSpace: 'nowrap'}}>{p.spots.length} places</span>
                    </button>
                    {on && (
                      <ol aria-label={`Places in ${p.name}`} style={{margin: 0, padding: '2px 10px 14px 44px', listStyle: 'none', columnWidth: 170, columnGap: 20}}>
                        {p.spots.map((s2, i) => (
                          <li
                            key={s2.name}
                            onMouseEnter={() => setSpot(s2.name)}
                            onMouseLeave={() => setSpot(null)}
                            style={{breakInside: 'avoid', opacity: !spot || spot === s2.name ? 1 : 0.45, transition: 'opacity 0.2s ease'}}>
                            <button
                              type="button"
                              className="spot-btn"
                              aria-haspopup={s2.fact ? 'dialog' : undefined}
                              disabled={!s2.fact}
                              onClick={() => openSpot(p, s2)}
                              style={{display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '4px 0', border: 0, background: 'transparent', color: 'inherit', font: 'inherit', fontSize: 15, textAlign: 'left', cursor: s2.fact ? 'pointer' : 'default'}}>
                              <span aria-hidden="true" style={{flex: 'none', width: 20, height: 20, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700, background: 'var(--fg)', color: 'var(--bg)'}}>{i + 1}</span>
                              <span className="spot-name">{s2.name}</span>
                              {s2.fact && <span aria-hidden="true" style={{marginLeft: 'auto', fontSize: 13, opacity: 0.6}}>→</span>}
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
              <li style={{borderTop: `1px solid ${ink(14)}`}} aria-hidden="true" />
            </ul>

          </div>
        </VStack>
      </div>

      <Dialog isOpen={Boolean(factSpot)} onOpenChange={(open) => { if (!open) setFactSpot(null); }} width={560} padding={0}>
        {factSpot && (
          <>
            <div style={{padding: '12px 16px 12px 20px'}}>
              <DialogHeader title={factSpot.spot.name} subtitle={`${factSpot.place.name} · ${factSpot.place.area}`} hasDivider={false} onOpenChange={(open) => { if (!open) setFactSpot(null); }} />
            </div>
            {factSpot.spot.image && (
              <img
                src={factSpot.spot.image}
                alt={factSpot.spot.imageAlt ?? factSpot.spot.name}
                style={{width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block'}}
              />
            )}
            <div style={{padding: 20}}>
              <VStack gap={2}>
                <Text color="secondary" size="sm" weight="semibold">Did you know?</Text>
                <Text textWrap="pretty">{factSpot.spot.fact}</Text>
                {factSpot.spot.imageCredit && (
                  <Text color="secondary" size="sm">
                    {factSpot.spot.imageCreditHref
                      ? <Link href={factSpot.spot.imageCreditHref} isExternalLink color="secondary" hasUnderline>{factSpot.spot.imageCredit}</Link>
                      : factSpot.spot.imageCredit}
                  </Text>
                )}
              </VStack>
            </div>
          </>
        )}
      </Dialog>
    </InterestShell>
  );
}

/* ---------------- Music ---------------- */

const cover = {border: '1px solid var(--edge)'} as const;

/** A round or square picture that falls back to the first letter when there is none. */
function Pic({src, name, round, size, fill}: {src?: string; name: string; round?: boolean; size: number; fill?: boolean}) {
  const r = round ? '50%' : 10;
  const w = fill ? '100%' : size;
  return src ? (
    <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" style={{...cover, width: w, height: w, objectFit: 'cover', borderRadius: r, flex: 'none', display: 'block'}} />
  ) : (
    <div aria-hidden="true" style={{...cover, width: w, height: w, borderRadius: r, flex: 'none', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: size / 3}}>{name.slice(0, 1)}</div>
  );
}

function SongRow({s, n, big}: {s: Song; n: number; big?: boolean}) {
  const body = (
    <HStack gap={3} align="center" style={{minWidth: 0}}>
      <Text color="secondary" size="sm" style={{width: 22, flex: 'none', fontVariantNumeric: 'tabular-nums'}}>{String(n).padStart(2, '0')}</Text>
      <Pic src={s.image} name={s.title} size={big ? 64 : 48} />
      <VStack gap={0.5} style={{minWidth: 0}}>
        <Text weight="semibold" style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{s.title}</Text>
        <Text color="secondary" size="sm" style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{s.artist}</Text>
        {big && s.note && <Text color="secondary" size="sm" textWrap="pretty">{s.note}</Text>}
      </VStack>
    </HStack>
  );
  return s.link ? <a href={s.link} target="_blank" rel="noreferrer" style={{color: 'inherit', textDecoration: 'none'}} aria-label={`${s.title} by ${s.artist}: open`}>{body}</a> : body;
}

export function MusicPage() {
  const nothing = !nowplaying.length && !favalbums.length && !favartists.length && !favgenres.length && !favsongs.length && !listened.length && !playlists.length;
  return (
    <InterestShell
      title="Music"
      intro="Music follows me everywhere: while coding, while travelling, while doing nothing at all. These are the artists, genres and songs that keep me company.">
      {nothing && (
        <Section id="playlists" title="Playlists" icon={MusicalNoteIcon} hasDivider={false}>
          <Text color="secondary">My music taste is being curated. Check back soon.</Text>
        </Section>
      )}

      {nowplaying.length > 0 && (
        <Section id="nowplaying" title="Currently Listening" icon={SpeakerWaveIcon} hasDivider={false}>
          <div data-stagger style={{display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))'}}>
            {nowplaying.map((s, i) => <div key={s.title + s.artist + i} data-item><SongRow s={s} n={i + 1} big /></div>)}
          </div>
        </Section>
      )}

      {favartists.length > 0 && (
        <Section id="artists" title="Favourite Artists" icon={MicrophoneIcon} hasDivider={false}>
          <div data-stagger style={{display: 'grid', gap: 28, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 150px), 1fr))'}}>
            {favartists.map((a) => {
              const inner = (
                <VStack gap={2} align="center" style={{textAlign: 'center'}}>
                  <Pic src={a.image} name={a.name} round size={132} />
                  <Text weight="semibold" textWrap="balance">{a.name}</Text>
                  {a.note && <Text color="secondary" size="sm" textWrap="pretty">{a.note}</Text>}
                </VStack>
              );
              return (
                <div key={a.name} data-item>
                  {a.link ? <a href={a.link} target="_blank" rel="noreferrer" style={{color: 'inherit', textDecoration: 'none'}} aria-label={`${a.name}: open`}>{inner}</a> : inner}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {favgenres.length > 0 && (
        <Section id="genres" title="Favourite Genres" icon={TagIcon} hasDivider={false}>
          <div data-stagger>
            <HStack gap={3} wrap="wrap">
              {favgenres.map((g) => (
                <div key={g.name} data-item title={g.note}>
                  <HStack gap={2} align="center" style={{...cover, borderRadius: 999, padding: '6px 18px 6px 6px'}}>
                    <Pic src={g.image} name={g.name} round size={36} />
                    <Text weight="semibold">{g.name}</Text>
                  </HStack>
                </div>
              ))}
            </HStack>
          </div>
        </Section>
      )}

      {favsongs.length > 0 && (
        <Section id="favsongs" title="Favourite Songs" icon={HeartIcon} hasDivider={false}>
          <div data-stagger style={{display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))'}}>
            {favsongs.map((s, i) => <div key={s.title + s.artist} data-item><SongRow s={s} n={i + 1} big /></div>)}
          </div>
        </Section>
      )}

      {favalbums.length > 0 && (
        <Section id="albums" title="Favourite Albums" icon={RectangleStackIcon} hasDivider={false}>
          <div data-stagger style={{display: 'grid', gap: 28, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 170px), 1fr))'}}>
            {favalbums.map((a) => {
              const inner = (
                <VStack gap={2}>
                  <div style={{aspectRatio: '1 / 1'}}><Pic src={a.image} name={a.title} size={170} fill /></div>
                  <VStack gap={0.5}>
                    <Text weight="semibold" textWrap="balance">{a.title}</Text>
                    <Text color="secondary" size="sm">{a.artist}</Text>
                    {a.note && <Text color="secondary" size="sm" textWrap="pretty">{a.note}</Text>}
                  </VStack>
                </VStack>
              );
              return (
                <div key={a.title + a.artist} data-item>
                  {a.link ? <a href={a.link} target="_blank" rel="noreferrer" style={{color: 'inherit', textDecoration: 'none'}} aria-label={`${a.title} by ${a.artist}: open`}>{inner}</a> : inner}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {listened.length > 0 && (
        <Section id="listened" title="Songs I've Listened To" icon={ClockIcon} hasDivider={false}>
          <div data-stagger style={{display: 'grid', gap: 18, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))'}}>
            {listened.map((s, i) => <div key={s.title + s.artist + i} data-item><SongRow s={s} n={i + 1} /></div>)}
          </div>
        </Section>
      )}

      {playlists.length > 0 && (
        <Section id="playlists" title="Playlists" icon={MusicalNoteIcon} hasDivider={false}>
          <div data-stagger>
            <Grid columns={{minWidth: 320, max: 2}} gap={4}>
              {playlists.map((p) => (
                <div key={p.name} data-item>
                  <Card padding={4}>
                    <VStack gap={3}>
                      <VStack gap={0.5}>
                        <Heading level={3} weight="semibold">{p.name}</Heading>
                        <Text color="secondary" textWrap="pretty">{p.description}</Text>
                      </VStack>
                      {p.embed && (
                        <iframe
                          title={`${p.name} playlist`}
                          src={p.embed}
                          loading="lazy"
                          allow="encrypted-media"
                          style={{width: '100%', height: 152, border: 0, borderRadius: 12}}
                        />
                      )}
                      <Link href={p.href} isExternalLink color="primary" hasUnderline>Open playlist</Link>
                    </VStack>
                  </Card>
                </div>
              ))}
            </Grid>
          </div>
        </Section>
      )}
    </InterestShell>
  );
}

/* ---------------- Watching ---------------- */

export function WatchingPage() {
  const groups = [
    ['series', 'TV Series'],
    ['movie', 'Movies'],
  ] as const;
  return (
    <InterestShell
      title="Watching"
      intro="Good stories are my favourite way to switch off. Here is what I have watched.">
      {watched.length === 0 ? (
        <Section id="watched" title="Watched" icon={FilmIcon} hasDivider={false}>
          <Text color="secondary">My watch list is on its way. Check back soon.</Text>
        </Section>
      ) : (
        groups.map(([kind, label]) => {
          const items = watched.filter((w) => w.kind === kind);
          if (!items.length) return null;
          return (
            <Section key={kind} id={kind} title={label} icon={kind === 'series' ? TvIcon : FilmIcon} hasDivider={false}>
              <div data-stagger>
                <Grid columns={{minWidth: 140, max: 6}} gap={5}>
                  {items.map((w) => {
                    const tile = (
                      <VStack gap={1.5}>
                        {w.poster ? (
                          <img
                            src={w.poster}
                            alt={`${w.title} poster`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            style={{width: '100%', aspectRatio: '2 / 3', objectFit: 'cover', borderRadius: 10, border: `1px solid ${ink(18)}`, display: 'block'}}
                          />
                        ) : (
                          <div
                            style={{
                              width: '100%', aspectRatio: '2 / 3', borderRadius: 10, border: `1px solid ${ink(18)}`, background: ink(6),
                              display: 'grid', placeItems: 'center', padding: 12, textAlign: 'center', fontWeight: 600,
                            }}>
                            {w.title}
                          </div>
                        )}
                        <VStack gap={0.5}>
                          <Text weight="semibold" size="sm">{w.title}</Text>
                          <Text color="secondary" size="sm">
                            {[w.year, w.rating ? '★'.repeat(Math.floor(w.rating)) + (w.rating % 1 ? '½' : '') : ''].filter(Boolean).join(' · ')}
                          </Text>
                          {w.note && <Text color="secondary" size="sm" textWrap="pretty">{w.note}</Text>}
                        </VStack>
                      </VStack>
                    );
                    return (
                      <div key={`${w.title}-${w.year}`} data-item>
                        {w.link ? <a href={w.link} target="_blank" rel="noopener noreferrer" style={{color: 'inherit', textDecoration: 'none', display: 'block'}}>{tile}</a> : tile}
                      </div>
                    );
                  })}
                </Grid>
              </div>
            </Section>
          );
        })
      )}
    </InterestShell>
  );
}

/* ---------------- Video games ---------------- */

/** Upgrades Steam's tiny 231×87 thumbnail URLs to sharper 616×353 / 460×215 artwork when available. */
function gameCoverCandidates(url: string): string[] {
  const m = url.match(/(https?:\/\/[^/]*steamstatic\.com\/store_item_assets\/steam\/apps\/(\d+)\/)(?:[a-f0-9]+\/)?capsule_231x87\.jpg/i);
  if (m) {
    const base = m[1];
    const list = [
      `${base}capsule_616x353.jpg`,
      `${base}header.jpg`,
      url.replace(/capsule_231x87\.jpg/i, 'capsule_616x353.jpg'),
      url.replace(/capsule_231x87\.jpg/i, 'header.jpg'),
      url,
    ];
    return [...new Set(list)];
  }
  return [url];
}

function GameCover({src, title}: {src: string; title: string}) {
  const candidates = gameCoverCandidates(src);
  const [idx, setIdx] = useState(0);
  const current = candidates[idx];
  const isLogo = /\.svg|logo/i.test(current);
  return (
    <div style={{position: 'relative', width: '100%', aspectRatio: '4 / 3', borderRadius: 10, border: `1px solid ${ink(18)}`, background: ink(8), overflow: 'hidden', display: 'grid', placeItems: 'center'}}>
      {!isLogo && (
        <img
          src={current}
          alt=""
          aria-hidden="true"
          loading="lazy"
          referrerPolicy="no-referrer"
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.65)', transform: 'scale(1.15)', pointerEvents: 'none'}}
        />
      )}
      <img
        src={current}
        alt={`${title} cover`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => { if (idx < candidates.length - 1) setIdx(idx + 1); }}
        style={{position: 'relative', width: '100%', height: '100%', objectFit: 'contain', padding: isLogo ? 18 : 0, boxSizing: 'border-box', display: 'block'}}
      />
    </div>
  );
}

export function GamingPage() {
  return (
    <InterestShell
      title="Video Games"
      icon={PuzzlePieceIcon}
      tone="games"
      intro="Games are how I recharge, and how I lose track of time. Here is what I play.">
      {games.length === 0 ? (
        <Text color="secondary">My game list is on its way. Check back soon.</Text>
      ) : (
        <div data-stagger>
          <Grid columns={{minWidth: 240, max: 3}} gap={6}>
            {games.map((g) => (
              <div key={g.title} data-item>
                <VStack gap={2}>
                  {g.cover ? (
                    <GameCover src={g.cover} title={g.title} />
                  ) : (
                    <div
                      aria-hidden="true"
                      style={{
                        width: '100%', aspectRatio: '4 / 3', borderRadius: 10, background: ink(6), border: `1px solid ${ink(18)}`,
                        display: 'grid', placeItems: 'center', padding: 12, textAlign: 'center', fontWeight: 600, fontSize: 15,
                      }}>
                      {g.title}
                    </div>
                  )}
                  <VStack gap={0.5}>
                    <Text weight="semibold" size="sm">{g.title}</Text>
                    {g.platform && <Text color="secondary" size="sm">{g.platform}</Text>}
                    {g.note && <Text color="secondary" size="sm" textWrap="pretty">{g.note}</Text>}
                  </VStack>
                </VStack>
              </div>
            ))}
          </Grid>
        </div>
      )}
    </InterestShell>
  );
}

/* ---------------- Learning ---------------- */

export function LearningPage() {
  return (
    <InterestShell
      title="Learning New Technologies"
      intro="I like picking up new tools and ideas, and then building something with them to see if they stick. Here is what I am into right now.">
      <Section id="learning" title="What I am learning" icon={LightBulbIcon} hasDivider={false}>
        {learning.length === 0 ? (
          <Text color="secondary">My learning list is on its way. Check back soon.</Text>
        ) : (
          <div data-stagger>
            <Grid columns={{minWidth: 300, max: 2}} gap={8}>
              {learning.map((l) => (
                <div key={l.title} data-item>
                  <VStack gap={2}>
                    <Heading level={3} weight="semibold">{l.title}</Heading>
                    {l.note && <Text color="secondary" textWrap="pretty">{l.note}</Text>}
                    {l.tags.length > 0 && (
                      <HStack gap={1.5} wrap="wrap">
                        {l.tags.map((t) => <Token key={t} label={t} size="sm" />)}
                      </HStack>
                    )}
                  </VStack>
                </div>
              ))}
            </Grid>
          </div>
        )}
      </Section>
    </InterestShell>
  );
}

/* ---------------- Memes ---------------- */

export function MemesPage() {
  return (
    <InterestShell
      title="Memes"
      icon={FaceSmileIcon}
      tone="games"
      intro="The internet's best export. A few that made me laugh, and one or two I have sent to the group chat more than once.">
      {memes.length === 0 ? (
        <Text color="secondary">My meme folder is on its way. Check back soon.</Text>
      ) : (
        <div data-stagger style={{columnWidth: 260, columnGap: 16}}>
          {memes.map((m) => (
            <figure key={m.src} data-item style={{margin: 0, marginBottom: 16, breakInside: 'avoid'}}>
              <img
                src={m.src}
                alt={m.note ? `${m.title}: ${m.note}` : m.title}
                loading="lazy"
                style={{width: '100%', height: 'auto', display: 'block', borderRadius: 12, border: `1px solid ${ink(18)}`}}
              />
              <figcaption style={{marginTop: 8, display: 'flex', flexDirection: 'column', gap: 2}}>
                <Text weight="semibold" size="sm">{m.title}</Text>
                {m.note && <Text color="secondary" size="sm" textWrap="pretty">{m.note}</Text>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </InterestShell>
  );
}
