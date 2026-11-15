// Types for the build script, so the tests can import it under `checkJs`
export type Token = {
  col: string;
  path: string;
  $type: string;
  $value: unknown;
  $extensions: { eds: { css: string | null; modes?: Record<string, unknown> } };
};
export type Styles = {
  Text: Record<string, Record<string, { $value: Record<string, string> }>>;
  Shadow: Record<string, { $value: Record<string, unknown>[] }>;
};
export const COLLECTIONS: string[];
export const OUT: URL;
export function loadTokens(dir?: URL): { tokens: Map<string, Token>; styles: Styles };
export function buildCss(input?: { tokens: Map<string, Token>; styles: Styles }): {
  css: string;
  problems: string[];
};
