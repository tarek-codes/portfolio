import {createContext, useContext, useEffect} from 'react';
import type {ComponentType, ReactNode, SVGProps} from 'react';
import {Link as RouterLink} from 'react-router-dom';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Icon} from '@astryxdesign/core/Icon';
import {toneStyle} from '../ui';

/** Pages that load on demand tell the app when they are on screen, so the scroll effects can attach to them. */
export const PageReady = createContext<() => void>(() => {});

export function InterestShell({
  title,
  intro,
  icon,
  tone,
  children,
}: {
  title: string;
  intro: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: string;
  children: ReactNode;
}) {
  const ready = useContext(PageReady);
  useEffect(() => { ready(); }, []); // once, when the page appears
  const headingStyle = tone ? {...toneStyle(tone), color: 'var(--pill-fg)'} : undefined;
  return (
    <>
      <VStack gap={4} paddingBlock={4}>
        <div data-hero>
          <RouterLink to="/" style={{color: 'inherit'}}>
            <Text color="secondary">← Home</Text>
          </RouterLink>
        </div>
        <div data-hero style={headingStyle}>
          {icon ? (
            <HStack gap={3} align="center">
              <Icon icon={icon} size="lg" color="inherit" />
              <Heading level={1} type="display-1" color="inherit" textWrap="balance">{title}</Heading>
            </HStack>
          ) : (
            <Heading level={1} type="display-1" color="inherit" textWrap="balance">{title}</Heading>
          )}
        </div>
        <div data-hero><Text type="large" color="secondary" textWrap="balance">{intro}</Text></div>
      </VStack>
      {children}
    </>
  );
}
