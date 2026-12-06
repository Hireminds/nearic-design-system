import assert from 'node:assert/strict';
import test from 'node:test';
import { Select } from '@nearic/ui-core';
import { render } from '../../../../scripts/render-component.mjs';

test('renders a native field with a visible label, the selected value and disabled options', () => {
  const html = render(Select, {
    label: 'Version', id: 'version', name: 'version', value: 'current', disabled: true,
    options: [{ value: 'current', label: '1.2.0' }, { value: 'previous', label: '1.1.0', disabled: true }],
  });
  assert.match(html, /<label[^>]*>.*Version.*<select/);
  assert.match(html, /<select[^>]*id="version"[^>]*name="version"[^>]*disabled=""/);
  assert.match(html, /<option value="current" selected="">1\.2\.0<\/option>/);
  assert.match(html, /<option value="previous" disabled="">1\.1\.0<\/option>/);
});
