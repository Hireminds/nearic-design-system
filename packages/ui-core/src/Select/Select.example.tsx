import { Select } from '@nearic/ui-core';
import '@nearic/ui-core/styles.css';
import '@nearic/tokens/tokens.css';

export function VersionField() {
  return <Select label="Версия" name="version" defaultValue="current"
    options={[{ value: 'current', label: '1.2.0' }, { value: 'previous', label: '1.1.0' }]} />;
}
