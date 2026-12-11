import {createContext} from 'react';
import type {ReactNode} from 'react';

/** The theme picker and light/dark switch, so pages without the home top bar (the admin) can show them too. */
export const ThemeControls = createContext<ReactNode>(null);
