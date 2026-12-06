import { useState } from 'react';
import { Checkbox } from '@nearic/ui-core';
import '@nearic/ui-core/styles.css';
import '@nearic/tokens/tokens.css';

export function ItemSelection() {
  const [checked, setChecked] = useState(false);
  return <Checkbox label="Выбрать устройство" checked={checked}
    onChange={event => setChecked(event.currentTarget.checked)} />;
}
