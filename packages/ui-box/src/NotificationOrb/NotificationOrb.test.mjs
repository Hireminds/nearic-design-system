import assert from 'node:assert/strict';
import test from 'node:test';
import { NotificationOrb } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('composes tinted IconButton and outlined Badge with clamped 99+ counter and disabled state', () => {
  const html = render(NotificationOrb, { icon: 'question', count: 128, label: 'Вопросы, ждут ответа: 128', pulse: true });
  assert.ok(html.includes('nr-icon-button'));
  assert.ok(html.includes('data-variant="tinted"'));
  assert.ok(html.includes('nr-badge'));
  assert.ok(html.includes('data-outlined="true"'));
  assert.ok(html.includes('aria-label="Вопросы, ждут ответа: 128"'));
  assert.ok(html.includes('data-box-icon="question"'));
  assert.ok(html.includes('>99+</span>'));
  assert.ok(html.includes('data-pulse="true"'));

  const locked = render(NotificationOrb, { icon: 'message', count: 0, label: 'Сообщения', pulse: true, disabled: true });
  assert.ok(locked.includes('disabled=""'));
  assert.ok(!locked.includes('nr-badge'));
  assert.ok(!locked.includes('data-pulse="true"'));
});
