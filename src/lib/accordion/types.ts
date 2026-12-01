import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { TagStatus } from '../tag/types.js';
import type { ContainerSize, HeadingLevel } from '../card/types.js';

/** Figma's Style (C2): `style` would clash with the HTML attribute */
export type AccordionVariant = 'flush' | 'contained';

/** `single`: opening an item closes the others (C6) */
export type AccordionType = 'single' | 'multiple';

export type AccordionProps = {
  /** Default 'flush': rows with rails. 'contained': each item a Raised card */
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
  /** An Informative Tag S before the chevron */
  tag?: { label: string; status?: TagStatus };
  /** Not focusable and always closed */
  disabled?: boolean;
  /** Bindable, default false */
  open?: boolean;
  /** The item's id. A URL hash that names it, or an element in its body, opens it (C8) */
  id?: string;
  /** The Body */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'id'>;
