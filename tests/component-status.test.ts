// @vitest-environment node
// The generated component status list (#97): status comes from Figma's
// description line, the list holds nothing but names, pages and statuses,
// and a missing status is reported, not dropped.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { codeExports, OUT, parseStatus, render } from '../scripts/components/status.mjs';

describe('component status', () => {
  it('reads the status word from the first line', () => {
    expect(parseStatus('Status: Beta')).toBe('Beta');
    expect(parseStatus('Status: Beta. One unit of content.')).toBe('Beta');
    expect(parseStatus('Status: Deprecated (2026-11-22). Use Table.')).toBe('Deprecated');
    expect(parseStatus('Status: stable')).toBe('Stable');
    expect(parseStatus('Status: Done')).toBeNull();
    expect(parseStatus('Buttons are meant to…')).toBeNull();
    expect(parseStatus('')).toBeNull();
  });

  it('knows the code exports', () => {
    const names = codeExports(
      "export { default as Button } from './button/Button.svelte';\nexport { default as Tag } from './tag/Tag.svelte';"
    );
    expect([...names]).toEqual(['Button', 'Tag']);
  });

  it('lists a missing or unknown status first, and keeps every component once', () => {
    const { markdown, missing } = render(
      [
        { name: 'Button', page: 'Buttons', statusLine: 'Status: Beta. Long description text.' },
        { name: 'Hero', page: 'Hero', statusLine: '' },
        { name: 'Old', page: 'Deprecated Components', statusLine: 'Status: Gone' }
      ],
      new Set(['Button'])
    );
    expect(missing).toEqual(['Hero', 'Old']);
    expect(markdown.indexOf('## Needs a status')).toBeLessThan(markdown.indexOf('## Beta'));
    expect(markdown).toContain('| Button | Yes | Buttons |');
    expect(markdown).not.toContain('Long description text');
    for (const name of ['Button', 'Hero', 'Old'])
      expect(markdown.match(new RegExp(`^\\| ${name} \\|`, 'gm'))).toHaveLength(1);
  });

  it('writes no carriage returns', () => {
    const { markdown } = render(
      [{ name: 'Button', page: 'Buttons', statusLine: 'Status: Beta\r' }],
      new Set()
    );
    expect(markdown).not.toContain('\r');
  });

  it('the committed list has no Figma keys or node IDs', () => {
    // A Windows checkout may turn LF into CRLF; the committed file is LF
    const md = readFileSync(OUT, 'utf8').replace(/\r/g, '');
    expect(md).not.toMatch(/\b\d+:\d+\b/);
    expect(md).not.toMatch(/figma\.com|[0-9a-zA-Z]{22,}/);
    expect(md).toContain('# Component status');
  });
});
