export const STATUSES: string[];
export const OUT: string;
export function parseStatus(line: string | undefined): string | null;
export function codeExports(indexSource: string): Set<string>;
export function render(
  components: { name: string; page: string; statusLine: string }[],
  exported: Set<string>
): { markdown: string; missing: string[] };
