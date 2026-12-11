import type {ComponentType, SVGProps} from 'react';
import {
  GlobeAsiaAustraliaIcon, MusicalNoteIcon, PuzzlePieceIcon, LightBulbIcon, FilmIcon, CameraIcon, SparklesIcon, PencilSquareIcon, FaceSmileIcon,
} from '@heroicons/react/24/outline';

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

/** The icon for each hobby, picked by the hobby's `icon` key (editable in /admin). */
export const HOBBY_ICONS: Record<string, IconType> = {
  travel: GlobeAsiaAustraliaIcon,
  photography: CameraIcon,
  writing: PencilSquareIcon,
  memes: FaceSmileIcon,
  music: MusicalNoteIcon,
  gaming: PuzzlePieceIcon,
  learning: LightBulbIcon,
  watching: FilmIcon,
  other: SparklesIcon,
};

export const hobbyIcon = (key?: string): IconType => HOBBY_ICONS[key ?? ''] ?? SparklesIcon;

/** Badge colour for each hobby, so the pills on the home page are not all grey. */
export const HOBBY_COLORS: Record<string, 'teal' | 'purple' | 'pink' | 'orange' | 'yellow' | 'red' | 'blue' | 'cyan' | 'neutral'> = {
  travel: 'teal',
  photography: 'purple',
  writing: 'cyan',
  memes: 'yellow',
  music: 'pink',
  gaming: 'orange',
  learning: 'yellow',
  watching: 'red',
  other: 'blue',
};

export const hobbyColor = (key?: string) => HOBBY_COLORS[key ?? ''] ?? 'blue';
