import {Component, useContext, useEffect} from 'react';
import type {ReactNode} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Button} from '@astryxdesign/core/Button';
import {PageReady} from './shell';

/** One quiet page for every kind of failure: a big code, one line of what happened, and the way out. */
export function ErrorPage({code, title, message, retry}: {code: string; title: string; message: string; retry?: boolean}) {
  const ready = useContext(PageReady);
  useEffect(() => { ready(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <VStack gap={4} align="center" justify="center" style={{minHeight: 'calc(100svh - 2 * var(--page-pad))', textAlign: 'center'}} role="alert">
      <Text color="secondary" weight="semibold" style={{fontSize: 'clamp(64px, 18vw, 140px)', lineHeight: 1, letterSpacing: '-0.04em', opacity: 0.9}}>{code}</Text>
      <Heading level={1} type="display-3" textWrap="balance">{title}</Heading>
      <Text color="secondary" textWrap="balance" style={{maxWidth: 440}}>{message}</Text>
      <HStack gap={2} justify="center" wrap="wrap">
        {retry && <Button label="Try again" variant="primary" onClick={() => location.reload()} />}
        <RouterLink to="/" style={{textDecoration: 'none'}}><Button label="Back home" variant={retry ? 'secondary' : 'primary'} /></RouterLink>
      </HStack>
    </VStack>
  );
}

export const NotFound = () => <ErrorPage code="404" title="Page not found" message="That link is broken or the page has moved." />;

/** Catches anything that throws while a page draws, so a bug shows this page instead of a blank screen. */
export class ErrorBoundary extends Component<{children: ReactNode}, {error: Error | null}> {
  state = {error: null as Error | null};
  static getDerivedStateFromError(error: Error) { return {error}; }
  componentDidCatch(error: Error) { console.error('[page]', error); }
  render() {
    const {error} = this.state;
    if (!error) return this.props.children;
    // a page that fails to download (offline, or a new version replaced the old files) is a connection problem, not a bug
    const load = /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(error.message);
    return load
      ? <ErrorPage code="Offline" title="Couldn't load this page" message="Check your connection and try again." retry />
      : <ErrorPage code="500" title="Something went wrong" message="The page hit an unexpected problem. Reloading usually fixes it." retry />;
  }
}
