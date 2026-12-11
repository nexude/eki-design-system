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
  /** An Informative Tag in the header */
  tag?: { label: string; status?: TagStatus };
  action?: PanelAction;
  /** The menu spot: put an overflow menu here (C7) */
  menu?: Snippet;
  /** Buttons at the panel's size, inside the padded content under the body */
  footer?: Snippet;
  /**
   * A footer bar divided from the content like the header (#75): full width,
   * Component/Height, the header's divider above it. For actions that stay
   * put under a scrolling body. Use S controls in an M panel, M in L
   */
  footerBar?: Snippet;
  /** The Body */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'>;
