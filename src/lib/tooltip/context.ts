// Inside a Tooltip's or Toggletip's trigger, IconButton and IconTag don't
// add their own label tooltip (code Tooltip plan C1, Q1).
import { getContext, setContext } from 'svelte';

const key = Symbol('eds-tooltip-trigger');

export const setInTooltip = () => setContext(key, true);

export const inTooltip = () => getContext<boolean | undefined>(key) === true;
