// Types for the build script, so the tests can import it under `checkJs`
export type BuiltIcon = {
  name: string;
  svg: string;
  viewBox: string;
  s?: string;
  sViewBox?: string;
  spin?: boolean;
};
export const SRC: string;
export const SPIN: Set<string>;
export function parse(svg: string): { viewBox: string; body: string };
export function loadIcons(dir?: string): Map<string, BuiltIcon>;
