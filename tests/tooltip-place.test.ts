// placeTooltip (code Tooltip plan C2): sides, flip, clamp, the arrow.
import { describe, expect, it } from 'vitest';
import { ARROW, EDGE, GAP, placeTooltip, sideOf } from '$lib/tooltip/place';

const viewport = { width: 1000, height: 800 };
const size = { width: 120, height: 40 };
// A 40 × 40 trigger in the middle
const mid = { left: 480, top: 380, right: 520, bottom: 420 };
const offset = ARROW + GAP;

describe('placeTooltip', () => {
  it('top: centred above, the arrow on the trigger centre', () => {
    expect(placeTooltip(mid, size, viewport, 'top')).toEqual({
      x: 440,
      y: 380 - offset - 40,
      side: 'top',
      arrow: 60
    });
  });

  it('bottom, start and end', () => {
    expect(placeTooltip(mid, size, viewport, 'bottom')).toMatchObject({
      y: 420 + offset,
      side: 'bottom'
    });
    expect(placeTooltip(mid, size, viewport, 'start')).toMatchObject({
      x: 480 - offset - 120,
      y: 380,
      side: 'left',
      arrow: 20
    });
    expect(placeTooltip(mid, size, viewport, 'end')).toMatchObject({
      x: 520 + offset,
      side: 'right'
    });
  });

  it('start / end follow the text direction', () => {
    expect(sideOf('start', true)).toBe('right');
    expect(placeTooltip(mid, size, viewport, 'end', true).side).toBe('left');
  });

  it('flips when the preferred side has no room and the other has more', () => {
    const top = { left: 480, top: 10, right: 520, bottom: 50 };
    expect(placeTooltip(top, size, viewport, 'top').side).toBe('bottom');
    const bottom = { left: 480, top: 760, right: 520, bottom: 795 };
    expect(placeTooltip(bottom, size, viewport, 'bottom').side).toBe('top');
  });

  it('stays when neither side has room enough but the preferred has more', () => {
    const tiny = { width: 1000, height: 100 };
    const a = { left: 480, top: 60, right: 520, bottom: 80 };
    expect(placeTooltip(a, size, tiny, 'top').side).toBe('top');
  });

  it('clamps to the edge and keeps the arrow on the trigger', () => {
    const corner = { left: 0, top: 380, right: 40, bottom: 420 };
    const p = placeTooltip(corner, size, viewport, 'top');
    expect(p.x).toBe(EDGE);
    expect(p.arrow).toBe(20 - EDGE);
  });

  it('the arrow stays off the corners when the trigger is past the bubble', () => {
    const edge = { left: -30, top: 380, right: -10, bottom: 420 };
    expect(placeTooltip(edge, size, viewport, 'top').arrow).toBe(12);
  });
});
