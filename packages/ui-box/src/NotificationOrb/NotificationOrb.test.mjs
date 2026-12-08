import assert from 'node:assert/strict';
import test from 'node:test';
import { NotificationOrb } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('renders accessible orb with clamped 99+ counter and disabled state', () => {
  const html = render(NotificationOrb, { icon: 'question', count: 120, label: 'Вопросы, ждут ответа: 120', pulse: true });
  assert.ok(html.includes('aria-label="Вопросы, ждут ответа: 120"'));
  assert.ok(html.includes('data-box-icon="question"'));
  assert.ok(html.includes('>99+</span>'));
  assert.ok(html.includes('data-pulse="true"'));
  const locked = render(NotificationOrb, { icon: 'message', count: 0, label: 'Сообщения', pulse: true, disabled: true });
  assert.ok(locked.includes('disabled=""'));
  assert.ok(!locked.includes('data-pulse="true"'));
});
