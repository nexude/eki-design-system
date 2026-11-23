// @vitest-environment node
// '@nexude/eds/dom' must load without Svelte (code PRD D1): plain-DOM code,
// Node and test runners without the Svelte plugin import it. Its import graph
// must never reach a .svelte file (0.2.0 had only the root entry, which does).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const LIB = resolve(__dirname, '..', 'src', 'lib');

function graph(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  const src = readFileSync(file, 'utf8');
  for (const [, spec] of src.matchAll(/(?:import|export)[^'"]*from\s+'(\.[^']+)'/g)) {
    const target = join(dirname(file), spec.replace(/\.js$/, '.ts'));
    if (target.endsWith('.svelte')) seen.add(target);
    else graph(target, seen);
  }
  return seen;
}

describe('@nexude/eds/dom', () => {
  it('reaches no .svelte file', () => {
    const files = [...graph(join(LIB, 'dom.ts'))].map((f) => f.slice(LIB.length + 1));
    expect(files.filter((f) => f.endsWith('.svelte'))).toEqual([]);
    expect(files).toContain(join('icon', 'dom.ts'));
    // Toasts (#60): the store is plain TypeScript
    expect(files).toContain(join('notification', 'toast.ts'));
  });

  it('is in the package exports', () => {
    const pkg = JSON.parse(readFileSync(resolve(LIB, '..', '..', 'package.json'), 'utf8'));
    expect(pkg.exports['./dom']).toEqual({ types: './dist/dom.d.ts', default: './dist/dom.js' });
  });
});
