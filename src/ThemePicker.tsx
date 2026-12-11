import {useState} from 'react';
import {Popover} from '@astryxdesign/core/Popover';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {SwatchIcon, CheckIcon} from '@heroicons/react/24/outline';
import {VIBES, type VibeId} from './themes';
import './theme-picker.css';

/** A button next to the light/dark switch that opens a 3 x 3 grid of looks for the whole portfolio. */
export default function ThemePicker({vibe, mode, onPick}: {vibe: VibeId; mode: 'light' | 'dark'; onPick: (id: VibeId) => void}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      label="Choose a theme"
      isOpen={open}
      onOpenChange={setOpen}
      placement="below"
      alignment="center"
      width={540}
      padding={3}
      closeButtonLabel="Close theme list"
      content={
        <VStack gap={2}>
          <Text weight="semibold">Theme</Text>
          <Text color="secondary" size="sm">Changes the colours, fonts and feel of the whole portfolio.</Text>
          <div className="vp-slider-wrap">
            <div className="vp-list" role="radiogroup" aria-label="Theme">
              {VIBES.map((v, idx) => {
                const p = mode === 'dark' ? v.dark : v.light;
                const on = v.id === vibe;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`vp-card${on ? ' on' : ''}`}
                    onClick={() => { onPick(v.id); setOpen(false); }}>
                    <span className="vp-card-top">
                      <span className="vp-prev" style={{background: p.bg, borderColor: p.border, color: p.ink, fontFamily: v.fonts?.heading}} aria-hidden="true">
                        <b>Aa</b>
                        <i style={{background: p.accent}} />
                        <i style={{background: p.ink2, width: 18, opacity: 0.6}} />
                      </span>
                      <span className="vp-num">{String(idx + 1).padStart(2, '0')}</span>
                      {on && <Icon icon={CheckIcon} size="sm" color="inherit" />}
                    </span>
                    <span className="vp-text">
                      <strong>{v.name}</strong>
                      <small>{v.blurb}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </VStack>
      }>
      <Button isIconOnly label="Change theme" variant="secondary" icon={<Icon icon={SwatchIcon} size="md" color="inherit" />} />
    </Popover>
  );
}
