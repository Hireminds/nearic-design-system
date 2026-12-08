import assert from 'node:assert/strict';
import test from 'node:test';
import { VoiceBar } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('composes 9 wave bars with IconButton stop and respects openLabel, levels and disabled', () => {
  const html = render(VoiceBar, { onOpen() {}, onStop() {}, disabled: true });
  assert.equal([...html.matchAll(/<i\b/g)].length, 9);
  assert.ok(html.includes('nr-icon-button'));
  assert.ok(html.includes('aria-label="Открыть переписку"'));
  assert.ok(html.includes('aria-label="Остановить озвучку"'));
  assert.equal([...html.matchAll(/disabled=""/g)].length, 2);

  const metered = render(VoiceBar, { levels: [10, 20, 40, 80, 100, 70, 50, 30, 10] });
  assert.ok(metered.includes('data-levels="10,20,40,80,100,70,50,30,10"'));
});
