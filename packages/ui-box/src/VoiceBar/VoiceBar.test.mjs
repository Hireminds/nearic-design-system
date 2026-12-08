import assert from 'node:assert/strict';
import test from 'node:test';
import { VoiceBar } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('renders 9 wave bars and accessible open/stop buttons with shared disabled state', () => {
  const html = render(VoiceBar, { onOpen() {}, onStop() {}, disabled: true });
  assert.equal([...html.matchAll(/<i\b/g)].length, 9);
  assert.ok(html.includes('aria-label="Агент говорит. Открыть переписку"'));
  assert.ok(html.includes('aria-label="Остановить озвучку"'));
  assert.equal([...html.matchAll(/disabled=""/g)].length, 2);
});
