import assert from 'node:assert/strict';
import test from 'node:test';
import { PageDots } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('renders page buttons with aria-current and pending accent marker', () => {
  const html = render(PageDots, {
    count: 3,
    active: 1,
    accentIndex: 2,
    labels: ['Домой', 'Сессии', 'Вопросы'],
  });
  assert.equal([...html.matchAll(/<button\b/g)].length, 3);
  assert.ok(html.includes('aria-label="Сессии" aria-current="page"'));
  assert.ok(html.includes('data-accent="2"'));
});
