import {Fragment, useEffect} from 'react';
import type {ReactNode} from 'react';
import {Link as RouterLink, useParams} from 'react-router-dom';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Badge} from '@astryxdesign/core/Badge';
import {PencilSquareIcon} from '@heroicons/react/24/outline';
import {writing, profile, type Post} from '../content';
import {Section} from '../ui';
import {InterestShell, PageReady} from './shell';
import {useContext} from 'react';

/* ---------------- helpers ---------------- */

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** every post with a web address made from its title (numbered when the title has no letters, or repeats) */
function withSlugs(posts: Post[]) {
  const seen = new Map<string, number>();
  return posts.map((p, i) => {
    const base = slugify(p.title) || `post-${i + 1}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return {post: p, slug: n ? `${base}-${n + 1}` : base};
  });
}

const words = (p: Post) => ((p.body ?? '').trim().match(/\S+/g) ?? []).length;
const minutes = (p: Post) => Math.max(1, Math.round(words(p) / 200));
const prettyDate = (d?: string) => {
  if (!d) return '';
  const t = Date.parse(d);
  return Number.isNaN(t) ? d : new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
};
const when = (p: Post) => { const t = Date.parse(p.date ?? ''); return Number.isNaN(t) ? 0 : t; };

/* ---------------- the text of a piece: a small, safe subset of markdown ---------------- */

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]+\))/g;
function inline(text: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    if (/^`.+`$/.test(part)) return <code key={i} style={{fontFamily: 'var(--font-family-code, ui-monospace, monospace)', fontSize: '0.92em', padding: '1px 6px', borderRadius: 6, background: 'color-mix(in srgb, var(--fg) 9%, transparent)'}}>{part.slice(1, -1)}</code>;
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (m) return <a key={i} href={m[2]} target={m[2].startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer" style={{textDecoration: 'underline'}}>{m[1]}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Body({text}: {text: string}) {
  const blocks = text.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  return (
    <VStack gap={5}>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (/^-{3,}$/.test(b.trim())) return <hr key={i} style={{border: 0, borderTop: '1px solid var(--edge)', width: '40%', margin: '12px auto'}} />;
        if (b.startsWith('## ')) return <Heading key={i} level={2} type="display-3" textWrap="balance">{b.slice(3)}</Heading>;
        if (b.startsWith('### ')) return <Heading key={i} level={3} weight="semibold">{b.slice(4)}</Heading>;
        if (b.startsWith('> ')) {
          return (
            <blockquote key={i} style={{margin: 0, padding: '2px 0 2px 20px', borderLeft: '3px solid rgba(128,128,128,0.55)'}}>
              <Text type="large" weight="normal" textWrap="pretty" style={{fontStyle: 'italic', lineHeight: 1.7}}>{inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</Text>
            </blockquote>
          );
        }
        if (lines.every((l) => /^[-*] /.test(l))) {
          return <ul key={i} style={{margin: 0, paddingLeft: 26, listStyle: 'disc', display: 'flex', flexDirection: 'column', gap: 8}}>{lines.map((l, k) => <li key={k}><Text type="large" weight="normal" style={{lineHeight: 1.7}}>{inline(l.slice(2))}</Text></li>)}</ul>;
        }
        return <Text key={i} type="large" weight="normal" textWrap="pretty" style={{lineHeight: 1.8}}>{inline(lines.join('\n'))}</Text>;
      })}
    </VStack>
  );
}

/* ---------------- the list of pieces ---------------- */

export default function WritingPage() {
  const items = withSlugs(writing).sort((a, b) => when(b.post) - when(a.post));
  return (
    <InterestShell title="Writing" intro="Random pieces, thoughts and blog posts: things I wanted to get out of my head and onto a page.">
      <Section id="writing" title="Pieces & Posts" icon={PencilSquareIcon} hasDivider={false}>
        {items.length === 0 ? (
          <div data-reveal>
            <Text color="secondary">The first piece is still being written. Check back soon.</Text>
          </div>
        ) : (
          <div data-stagger style={{display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))'}}>
            {items.map(({post, slug}) => {
              const body = (
                <VStack gap={3} style={{height: '100%'}}>
                  <HStack gap={2} align="center" wrap="wrap">
                    {post.kind && <Badge label={post.kind} variant="neutral" />}
                    {post.date && <Text color="secondary" size="sm">{prettyDate(post.date)}</Text>}
                  </HStack>
                  <Heading level={3} type="display-3" textWrap="balance">{post.title}</Heading>
                  {post.excerpt && <Text color="secondary" textWrap="pretty">{post.excerpt}</Text>}
                  <div style={{marginTop: 'auto'}}>
                    <Text size="sm" weight="semibold">{post.link && !post.body ? 'Read it elsewhere ↗' : `Read · ${minutes(post)} min`}</Text>
                  </div>
                </VStack>
              );
              const box = {display: 'block', color: 'inherit', textDecoration: 'none', border: '1px solid var(--edge)', borderRadius: 12, padding: 22, height: '100%'} as const;
              return (
                <div key={slug} data-item>
                  {post.link && !post.body
                    ? <a href={post.link} target="_blank" rel="noopener noreferrer" style={box}>{body}</a>
                    : <RouterLink to={`/interests/writing/${slug}`} style={box}>{body}</RouterLink>}
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </InterestShell>
  );
}

/* ---------------- one piece, laid out for reading ---------------- */

export function WritingPostPage() {
  const {slug} = useParams();
  const ready = useContext(PageReady);
  useEffect(() => { ready(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const found = withSlugs(writing).find((x) => x.slug === slug);
  useEffect(() => {
    if (!found) return;
    const before = document.title;
    document.title = `${found.post.title} · ${profile.name}`;
    return () => { document.title = before; };
  }, [found]);

  if (!found) {
    return (
      <VStack gap={4} paddingBlock={4}>
        <RouterLink to="/interests/writing" style={{color: 'inherit'}}><Text color="secondary">← Writing</Text></RouterLink>
        <Heading level={1} type="display-3">That piece is not here</Heading>
        <Text color="secondary">It may have moved or been taken down.</Text>
      </VStack>
    );
  }
  const {post} = found;
  return (
    <article style={{maxWidth: 700, marginInline: 'auto', width: '100%'}}>
      <VStack gap={6} paddingBlock={4}>
        <VStack gap={4}>
          <RouterLink to="/interests/writing" style={{color: 'inherit'}}><Text color="secondary">← Writing</Text></RouterLink>
          <HStack gap={2} align="center" wrap="wrap">
            {post.kind && <Badge label={post.kind} variant="neutral" />}
            {post.date && <Text color="secondary" size="sm">{prettyDate(post.date)}</Text>}
            {post.body && <Text color="secondary" size="sm">· {minutes(post)} min read</Text>}
          </HStack>
          <Heading level={1} type="display-1" textWrap="balance">{post.title}</Heading>
          {post.excerpt && <Text type="large" color="secondary" textWrap="balance">{post.excerpt}</Text>}
        </VStack>
        {post.body ? <Body text={post.body} /> : <Text color="secondary">This one lives elsewhere.</Text>}
        {post.link && (
          <Text size="sm"><a href={post.link} target="_blank" rel="noopener noreferrer" style={{textDecoration: 'underline'}}>Also available here ↗</a></Text>
        )}
        <div style={{borderTop: '1px solid var(--edge)', paddingTop: 20}}>
          <RouterLink to="/interests/writing" style={{color: 'inherit'}}><Text weight="semibold">← More writing</Text></RouterLink>
        </div>
      </VStack>
    </article>
  );
}
