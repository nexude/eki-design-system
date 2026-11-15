// Icon and iconElement in the DOM (code Icon plan I5–I8). Size, stroke and
// the S / M switch need real CSS: those are checked in the browser
// (e2e/icon.spec.ts).
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Icon from '$lib/icon/Icon.svelte';
import { iconElement } from '$lib/icon/dom.js';
import check from '$lib/icons/check.js';
import dots from '$lib/icons/dots.js';
import loader from '$lib/icons/loader-2.js';

const svgOf = (icon: typeof check, props: Record<string, unknown> = {}) =>
  render(Icon, { icon, ...props }).container.querySelector('svg.eds-icon') as SVGSVGElement;

describe.each([
  ['Icon', svgOf],
  [
    'iconElement',
    (icon: typeof check, props: Record<string, unknown> = {}) => iconElement(icon, props)
  ]
])('%s', (_, make) => {
  it('draws the icon in the SVG namespace, decorative by default', () => {
    const svg = make(check);
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    const path = svg.querySelector('path')!;
    expect(path.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(path.getAttribute('stroke')).toBe('currentColor');
  });

  it('takes an accessible name', () => {
    const svg = make(check, { label: 'Done' });
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Done');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
  });

  it('sets data-size only when a size is given (D4d)', () => {
    expect(make(check).hasAttribute('data-size')).toBe(false);
    expect(make(check, { size: 's' }).getAttribute('data-size')).toBe('s');
  });

  it('nests both drawings of an S / M set, each with its own viewBox', () => {
    const svg = make(dots);
    expect(svg.hasAttribute('viewBox')).toBe(false);
    expect(svg.querySelector('.eds-icon__m')!.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.querySelector('.eds-icon__s')!.getAttribute('viewBox')).toBe('0 0 16 16');
  });

  it('spins loader-2', () => {
    expect(make(loader).classList.contains('eds-icon--spin')).toBe(true);
    expect(make(check).classList.contains('eds-icon--spin')).toBe(false);
  });
});
