import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Figma's Content on LoadStatus */
export type LoadStatusState = 'loading' | 'slow' | 'ready';
/** Figma's Size: Component/Height */
export type LoadStatusSize = 's' | 'm';

export type LoadStatusProps = {
  /** Loading, Slow (adds a note and Retry) or Ready (new content waits for a
   *  click). Default 'loading' */
  status?: LoadStatusState;
  /** What is loading ("Loading notes…"); on Ready the button's label ("Show 2
   *  notes") */
  label: string;
  /** Default 'm' */
  size?: LoadStatusSize;
  /** Slow: the note. Default "This is taking longer than usual." */
  slowText?: string;
  /** Default "Retry" */
  retryLabel?: string;
  /** Slow: shows Retry */
  onretry?: () => void;
  /** Ready: the button was pressed */
  onshow?: () => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** The request, as the app knows it */
export type LoadRegionStatus = 'loading' | 'loaded' | 'error';
/** What the region shows: Waiting (the first moment: space reserved, nothing
 *  drawn), Loading, Slow, Ready (loaded, waiting for a click), Error, Loaded */
export type LoadRegionPhase = 'waiting' | 'loading' | 'slow' | 'ready' | 'error' | 'loaded';

/** What the `children` snippet gets */
export type LoadRegionView = {
  phase: LoadRegionPhase;
  /** Draw skeletons for what's missing. True from the start: the region keeps
   *  them invisible while it waits, so they reserve the space. False on a
   *  refresh, where the old content stays */
  skeleton: boolean;
  /** New content has arrived but waits for a click: keep showing the old */
  held: boolean;
  /** The status line or the error. Render it once, where it can come and go
   *  without moving the content, such as a toolbar row */
  status: Snippet;
};

export type LoadRegionProps = {
  /** The request's status */
  status: LoadRegionStatus;
  /** What is loading, e.g. "Loading shared items…" */
  label: string;
  /** What failed, e.g. "Couldn't load shared items." */
  errorText: string;
  /** Announced to screen readers after a load they were told about. Default
   *  "Loaded" */
  loadedText?: string;
  /** Set it when late content goes above or between what's already shown,
   *  e.g. "Show 2 shared items". If the reader has scrolled or used the region
   *  since loading began, the content waits behind a button with this label */
  showLabel?: string;
  /** Shows Retry when loading is slow or has failed */
  onretry?: () => void;
  /** The held content was let in */
  onshow?: () => void;
  /** The status line's size. Default 'm' */
  size?: LoadStatusSize;
  /** Milliseconds before anything is drawn. Default 300 */
  delay?: number;
  /** Milliseconds before loading counts as slow. Default 10000 */
  slowAfter?: number;
  /** Default "This is taking longer than usual." */
  slowText?: string;
  /** Default "Retry" */
  retryLabel?: string;
  children: Snippet<[LoadRegionView]>;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
