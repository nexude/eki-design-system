import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Figma's Type: where it sits. A toast is drawn by Toaster (C1) */
export type NotificationType = 'inline' | 'banner' | 'toast';
/** Figma's Status; Info uses the Brand colours */
export type NotificationStatus = 'info' | 'success' | 'warning' | 'danger';
/** Notification has M and L; it always sets its own size (C2) */
export type NotificationSize = 'm' | 'l';

/** Figma's Action: a Button Tertiary Neutral S */
export type NotificationAction = {
  label: string;
  /** A link with the button look */
  href?: string;
  onclick?: (event: MouseEvent) => void;
};

export type NotificationProps = {
  /** Default 'inline' */
  type?: NotificationType;
  /** Default 'info' */
  status?: NotificationStatus;
  /** Default 'm' */
  size?: NotificationSize;
  /** The bold first line (Figma's Show title) */
  title?: string;
  /** The message. Or pass `children` for rich text (a link) */
  text?: string;
  children?: Snippet;
  action?: NotificationAction;
  /** Shows the dismiss button (Figma's Show dismiss); without it there's none (C3) */
  ondismiss?: () => void;
  /** The dismiss button's accessible name. Default "Dismiss" */
  dismissLabel?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'>;

/** What `toast()` takes */
export type ToastOptions = {
  /** Default 'info' */
  status?: NotificationStatus;
  title?: string;
  text: string;
  /** Choosing it also dismisses the toast */
  action?: NotificationAction;
  /** Milliseconds before it hides; 0 = stays until dismissed. Default: 5000 for
   *  Info and Success, 0 for Warning and Danger (C6) */
  duration?: number;
  dismissLabel?: string;
};

export type ToasterProps = {
  /** The toasts' size. Default 'm' */
  size?: NotificationSize;
  /** The region's accessible name. Default "Notifications" */
  label?: string;
};
