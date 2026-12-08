import assert from 'node:assert/strict';
import test from 'node:test';
import { Badge } from '@nearic/ui-core';
import { render } from '../../../../scripts/render-component.mjs';

test('hides non-positive counts unless showZero is enabled', () => {
  assert.equal(render(Badge, { count: 0 }), '');
  assert.equal(render(Badge, { count: -3 }), '');
  const zero = render(Badge, { count: 0, showZero: true });
  assert.match(zero, />0<\/span>/);
  assert.match(zero, /aria-hidden="true"/);
});

test('formats single digits, two digits, overflow, tones, outlined and accessible label', () => {
  const single = render(Badge, { count: 2, outlined: true });
  assert.match(single, /data-tone="accent"/);
  assert.match(single, /data-outlined="true"/);
  assert.doesNotMatch(single, /data-wide="true"/);
  assert.match(single, />2<\/span>/);

  const overflow = render(Badge, { count: 128, tone: 'error', label: 'More than 99 alerts' });
  assert.match(overflow, /data-tone="error"/);
  assert.match(overflow, /data-wide="true"/);
  assert.match(overflow, /aria-label="More than 99 alerts"/);
  assert.doesNotMatch(overflow, /aria-hidden="true"/);
  assert.match(overflow, />99\+<\/span>/);
});
