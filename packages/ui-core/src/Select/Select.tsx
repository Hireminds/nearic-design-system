import * as React from 'react';
import { classNames } from '../classNames.js';
import { Icon } from '../Icon/index.js';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>,
  'children' | 'value' | 'defaultValue' | 'multiple' | 'size'> {
  label: string;
  options: readonly SelectOption[];
}

export type SelectProps = SelectFieldProps & (
  | { value: string; defaultValue?: never }
  | { value?: undefined; defaultValue?: string }
);

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, className, ...props }, ref
) {
  return <label className={classNames('nr-select', styles.root, className)}>
    <span className={styles.label}>{label}</span>
    <span className={styles.field}>
      <select {...props} ref={ref} className={styles.control}>
        {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>)}
      </select>
      <Icon name="next" size="small" className={styles.arrow} />
    </span>
  </label>;
});
