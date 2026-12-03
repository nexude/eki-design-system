// What a SideNavigation shares with its sections and rows: the size, read
// live (their action IconButtons are S in M rows, M in L rows).
import { getContext, setContext } from 'svelte';
import type { SideNavigationSize } from './types.js';

export type SideNavigationContext = { readonly size: SideNavigationSize };

const key = Symbol('eds-side-navigation');

export const setSideNavigation = (ctx: SideNavigationContext) => setContext(key, ctx);

export const getSideNavigation = () => getContext<SideNavigationContext | undefined>(key);
