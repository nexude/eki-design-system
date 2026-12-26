import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { TagStatus } from '../tag/types.js';

/** Card and Panel have M and L; they always set their own size */
export type ContainerSize = 'm' | 'l';
/** The title's heading level (C3) */
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;
/** Figma's Surface on Card */
export type CardSurface = 'raised' | 'outline' | 'muted';
/** Figma's Layout: Horizontal puts the media in a start column */
export type CardLayout = 'vertical' | 'horizontal';
/** Figma's Interaction = Selectable: the indicator, and the whole card toggles it (C6) */
export type CardControl = 'radio' | 'checkbox';

/** Which parts a loading card holds space for */
export type CardSkeleton = {
  /** Default: whether the card has `media` */
  media?: boolean;
  /** Default: whether the card has an `icon` or `start` */
  start?: boolean;
  /** Default true */
  description?: boolean;
  /** Lines of body text. Default 2 (Vertical), 1 (Horizontal); 0 for none */
  lines?: number;
};

type CardTitle =
  | {
      /** Required: the visible title, a heading */
      title: string;
      isLoading?: false;
    }
  | {
      title?: string;
      /** Figma's State=Loading, static cards only: skeletons in place of the
       *  content, hidden from screen readers. Pair it with a text status */
      isLoading: boolean;
    };

export type CardProps = CardTitle & {
  /** isLoading: the parts to hold space for */
  skeleton?: CardSkeleton;
  description?: string;
  /** The start icon */
  icon?: EdsIcon;
  /** Other start content (an emoji); replaces `icon` (C9) */
  start?: Snippet;
  /** Default 'm' */
  size?: ContainerSize;
  /** Default 'raised' */
  surface?: CardSurface;
  /** Default 'vertical'. Only changes where the media goes */
  layout?: CardLayout;
  /** Default 3 (C3) */
  headingLevel?: HeadingLevel;
  /** An Informative Tag S after the title */
  tag?: { label: string; status?: TagStatus };
  /** The menu spot: put an overflow menu here. It stays clickable on a clickable card (C7) */
  menu?: Snippet;
  /** Media on top (Vertical) or in a start column (Horizontal), e.g. an <img> (C8) */
  media?: Snippet;
  /** Buttons at the card's size. Not on clickable cards (C14) */
  footer?: Snippet;
  /** The Body */
  children?: Snippet;
  /** Clickable: the title becomes a link stretched over the card (C5) */
  href?: string;
  /** Clickable: the title becomes a button stretched over the card (C5) */
  onclick?: (event: MouseEvent) => void;
  /** Clickable: the arrow at the header's end (Figma's Show arrow). Default
   *  true. Turn it off when the end holds a menu or other content (#76) */
  hasArrow?: boolean;
  /** Clickable: the arrow's icon (Figma's Arrow icon). Default arrow-right;
   *  e.g. external-link on a card that opens another site */
  arrowIcon?: EdsIcon;
  /** An href card that opens in a new tab: target="_blank" and
   *  rel="noopener noreferrer". It doesn't change the icon; set arrowIcon
   *  for that. Ignored without href (#66) */
  isExternal?: boolean;
  /** isExternal: the hint screen readers get after the title. Default
   *  "Opens in a new tab" */
  externalLabel?: string;
  /** Selectable: the indicator; the whole card is its label (C6) */
  control?: CardControl;
  /** Bindable: checkbox cards */
  checked?: boolean;
  /** Bindable: radio cards, the group's selected value (selected when group === inputValue) */
  group?: string;
  /** Selectable: the input's name (required for radio cards) */
  name?: string;
  /** Selectable: the input's value (required for radio cards) */
  inputValue?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onclick' | 'children'>;
