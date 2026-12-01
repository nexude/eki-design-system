// What an Accordion shares with its items (C1): the look and heading level,
// read live, and the single-mode rule (C6).
import { getContext, setContext } from 'svelte';
import type { ContainerSize, HeadingLevel } from '../card/types.js';
import type { AccordionType } from './types.js';

export type AccordionContext = {
  readonly size: ContainerSize;
  readonly type: AccordionType;
  readonly headingLevel: HeadingLevel;
  /** Registers an item's close function; returns the unregister function */
  register: (close: () => void) => () => void;
  /** An item opened: in single mode the others close */
  opened: (close: () => void) => void;
};

const key = Symbol('eds-accordion');

export const setAccordion = (ctx: AccordionContext) => setContext(key, ctx);

export const getAccordion = () => getContext<AccordionContext | undefined>(key);
