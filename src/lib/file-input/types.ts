import type { HTMLInputAttributes } from 'svelte/elements';
import type { FieldProps, InputOwned } from '../field/types.js';

/** One file in the list. The app keeps the list; FileInput only shows it */
export type FileItem = {
  /** Stable key; defaults to the name */
  id?: string;
  name: string;
  /** Bytes, shown as "1.3 MB" */
  size?: number;
  /** Default 'uploaded' */
  status?: 'uploaded' | 'uploading' | 'error';
  /** 0–100 while uploading */
  progress?: number;
  /** The error text */
  error?: string;
};

export type FileInputProps = FieldProps & {
  /** Figma's Type: a "Choose file" button, or a dashed dropzone. Default 'button' */
  type?: 'button' | 'dropzone';
  /** Called with the files picked or dropped */
  onfiles?: (files: File[]) => void;
  /** The files to list under the field (Figma's .FileItem rows) */
  items?: FileItem[];
  onremove?: (item: FileItem) => void;
  oncancel?: (item: FileItem) => void;
  onretry?: (item: FileItem) => void;
  /** The button's label. Default "Choose file" (or "Choose files" with multiple) */
  chooseLabel?: string;
  /** Next to the button with nothing picked. Default "No file chosen" */
  emptyText?: string;
  /** The dropzone's prompt. Default "Drag files here or" … "browse" */
  prompt?: string;
  browseLabel?: string;
  /** While dragging over. Default "Drop to upload" */
  dropLabel?: string;
} & Omit<HTMLInputAttributes, InputOwned | 'onchange' | 'oncancel' | 'onremove'>;
