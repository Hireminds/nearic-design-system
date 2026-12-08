import assert from 'node:assert/strict';
import test from 'node:test';
import { ChatBubble } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('renders interactive button for clickable bubbles and div for static messages', () => {
  const ask = render(ChatBubble, {
    text: 'Запустить тесты?',
    actionLabel: 'Ответить',
    actionIcon: 'next',
    onClick() {},
  });
  assert.ok(ask.startsWith('<button'));
  assert.ok(ask.includes('Ответить'));
  const sent = render(ChatBubble, { text: 'Проверь сборку.', direction: 'outgoing' });
  assert.ok(sent.startsWith('<div'));
  assert.ok(sent.includes('data-variant="outgoing"'));
});
