/** One EDS icon: a generated module under @nexude/eds/icons/<name> (code Icon plan I3) */
export type EdsIcon = {
  /** The EDS Icons component name, e.g. 'alert-triangle' */
  name: string;
  /** Inner markup of the 24 × 24 drawing, colours as currentColor */
  svg: string;
  /** The 16 × 16 drawing for Size S, on the few icons Figma draws twice (I7) */
  s?: string;
  /** Spins, like Motion/Loader in Figma (loader-2, I8) */
  spin?: boolean;
};

/** Figma's Size modes S / M / L (Conventions §2) */
export type IconSize = 's' | 'm' | 'l';

export type IconOptions = {
  /** Sets data-size; leave it out to inherit the size from the context (D4d) */
  size?: IconSize;
  /** An accessible name. Without one the icon is decorative (aria-hidden) */
  label?: string;
};
