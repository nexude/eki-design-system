import type { HTMLAttributes } from 'svelte/elements';

/** Figma's Shape */
export type SkeletonShape = 'block' | 'text';

export type SkeletonProps = {
  /** Block: an area (an image, an icon, a chart). Text: a bar inside one line
   *  of the text around it, so nothing moves when the text arrives.
   *  Default 'block' */
  shape?: SkeletonShape;
  /** A CSS length, or a number of pixels. Default: the container's width */
  width?: number | string;
  /** A CSS length, or a number of pixels. Default: the container's height
   *  (Block), one line (Text) */
  height?: number | string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;
