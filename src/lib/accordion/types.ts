import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { ContainerSize, HeadingLevel } from '../card/types.js';

/** Figma's Style (C2): `style` would clash with the HTML attribute */
export type AccordionVariant = 'flush' | 'outline';

/** `single`: opening an item closes the others (C6) */
export type AccordionType = 'single' | 'multiple';

export type AccordionProps = {
  /** Default 'flush': rows with rails. 'outline': each item in its own border */
  variant?: AccordionVariant;
  /** Default 'm' */
  size?: ContainerSize;
  /** Default 'multiple' */
  type?: AccordionType;
  /** The heading around each item's header. Default 3 (C3) */
  headingLevel?: HeadingLevel;
  /** The items: AccordionItem */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

export type AccordionItemProps = {
  /** Required: the header's text */
  title: string;
  /** A start icon */
  icon?: EdsIcon;
  /** At the end of the header, outside the toggle: Tags, IconButtons, a menu.
   *  S in M accordions, M in L: an IconButton follows by itself, a Tag needs
   *  its own `size` */
  actions?: Snippet;
  /** Not focusable and always closed */
  disabled?: boolean;
  /** Bindable, default false */
  open?: boolean;
  /** The item's id. A URL hash that names it, or an element in its body, opens it (C8) */
  id?: string;
  /** The Body */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'id'>;
