import * as React from 'react';
import { classNames } from '../classNames.js';
import type { LabeledInputProps } from '../input.js';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<LabeledInputProps, 'checked' | 'defaultChecked'> {
  /** @labelKey props.checkbox.checked */
  checked: boolean;
  indeterminate?: boolean;
  hideLabel?: boolean;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, checked, indeterminate = false, hideLabel = false, className, onChange, ...props }, ref
) {
  const input = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => input.current!, []);
  React.useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return <label className={classNames('nr-checkbox', styles.root, className)} data-hidden-label={hideLabel || undefined}>
    <input {...props} ref={input} className={styles.control} type="checkbox" checked={checked}
      aria-checked={indeterminate ? 'mixed' : undefined} onChange={event => {
        event.currentTarget.indeterminate = indeterminate;
        onChange?.(event);
      }} />
    <span className={styles.label}>{label}</span>
  </label>;
});
