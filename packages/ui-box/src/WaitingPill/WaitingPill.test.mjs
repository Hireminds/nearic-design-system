import assert from 'node:assert/strict';
import test from 'node:test';
import { WaitingPill } from '@nearic/ui-box';
import { render } from '../../../../scripts/render-component.mjs';

test('renders work prefix before waiting label when working and omits it otherwise', () => {
  const busy = render(WaitingPill, { working: true, workingLabel: 'В работе', label: 'Ждёт ответа' });
  assert.ok(busy.indexOf('>В работе<') > 0 && busy.indexOf('>В работе<') < busy.indexOf('>Ждёт ответа<'));
  assert.ok(busy.includes('data-working="В работе"'));
  const idle = render(WaitingPill, { working: false, label: 'Ждёт ответа' });
  assert.ok(!idle.includes('В работе'));
  assert.ok(idle.includes('data-working=""'));
});
