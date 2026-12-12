import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { TagStatus } from '../tag/types.js';
import type { ContainerSize, HeadingLevel } from '../card/types.js';

/** Figma's Surface on Panel: no Raised */
export type PanelSurface = 'outline' | 'muted';

/** The header's one Button, Primary Brand (C12) */
export type PanelAction = {
  label: string;
  icon?: EdsIcon;
  /** A link with the button look */
  href?: string;
  onclick?: (event: MouseEvent) => void;
};

export type PanelProps = {
  /** Required: the visible title, an uppercase heading */
  title: string;
  /** Default 'm' */
  size?: ContainerSize;
  /** Default 'outline' */
  surface?: PanelSurface;
  /** Default 2 (C3) */
  headingLevel?: HeadingLevel;
  /** Figma's Interaction = Link: the arrow after the title opens this (C10) */
  href?: string;
  /** Figma's Interaction = Accordion: the chevron before the title folds the panel (C11) */
  collapsible?: boolean;
  /** Bindable, default true. A folded panel keeps its Body mounted */
  open?: boolean;
  /**
   * Figma's Interaction = Tabs: a row of tabs after the title, filling the
   * header's height. Use it or `href`, not both
   */
  tabs?: Snippet;
  /**
   * Default false: the panel grows with its content and is no scroll
   * container, so the wheel scrolls the page (#107). True, for a panel of
   * fixed height: the content scrolls with the EDS scrollbar at the panel's
   * edge, while the header and the footer stay put
   */
  scrolls?: boolean;
  /** An Informative Tag in the header */
  tag?: { label: string; status?: TagStatus };
  action?: PanelAction;
  /** The menu spot: put an overflow menu here (C7) */
  menu?: Snippet;
  /**
   * The footer: a bar after the content, divided from it like the header
   * (#75): full width, Component/Height, the header's divider above it. Its
   * actions stay put while the content scrolls (`scrolls`). Use S controls in an M
   * panel, M in L
   */
  footer?: Snippet;
  /** The Body */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'>;
