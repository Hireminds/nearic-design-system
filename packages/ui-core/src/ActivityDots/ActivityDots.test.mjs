import assert from 'node:assert/strict';
import test from 'node:test';
import { ActivityDots } from '@nearic/ui-core';
import { render } from '../../../../scripts/render-component.mjs';

test('renders decorative dots by default and exposes status role when label is passed', () => {
  const decorative = render(ActivityDots, {});
  assert.match(decorative, /data-active="true"/);
  assert.match(decorative, /data-tone="accent"/);
  assert.match(decorative, /aria-hidden="true"/);
  assert.equal((decorative.match(/<i\b/g) ?? []).length, 3);

  const status = render(ActivityDots, { active: false, tone: 'neutral', label: 'Working in background' });
  assert.match(status, /data-active="false"/);
  assert.match(status, /data-tone="neutral"/);
  assert.match(status, /role="status"/);
  assert.match(status, /aria-label="Working in background"/);
});
