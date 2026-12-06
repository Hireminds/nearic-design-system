import assert from 'node:assert/strict';
import test from 'node:test';
import { Checkbox } from '@nearic/ui-core';
import { render } from '../../../../scripts/render-component.mjs';

test('renders a labelled native checkbox with its visible mixed state before hydration', () => {
  const html = render(Checkbox, { label: 'Select all', checked: false, indeterminate: true, disabled: true });
  assert.match(html, /<label/);
  assert.match(html, /<input[^>]*type="checkbox"/);
  assert.match(html, /aria-checked="mixed"/);
  assert.match(html, /disabled=""/);
  assert.doesNotMatch(html, /\schecked=""/);
  assert.match(html, /Select all/);
});
