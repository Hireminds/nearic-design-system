import * as React from 'react';
import { classNames } from '../classNames.js';
import styles from './Badge.module.css';

export type BadgeTone = 'accent' | 'neutral' | 'error';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** @labelKey props.badge.count */
  count: number;
  max?: number;
  tone?: BadgeTone;
  /** @labelKey props.badge.outlined */
  outlined?: boolean;
  /** @labelKey props.badge.showZero */
  showZero?: boolean;
  label?: string;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    count,
    max = 99,
    tone = 'accent',
    outlined = false,
    showZero = false,
    label,
    className,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    ...props
  },
  ref,
) {
  const normalized = Number.isFinite(count) ? Math.trunc(count) : 0;
  if (normalized <= 0 && !showZero) return null;
  const limit = Number.isFinite(max) ? Math.max(1, Math.trunc(max)) : 99;
  const clamped = Math.max(0, normalized);
  const display = clamped > limit ? `${limit}+` : String(clamped);
  const accessibleName = label ?? ariaLabel;

  return (
    <span
      {...props}
      ref={ref}
      className={classNames('nr-badge', styles.root, className)}
      data-tone={tone}
      data-outlined={outlined ? 'true' : undefined}
      data-wide={display.length > 1 ? 'true' : undefined}
      data-count={clamped}
      data-max={limit}
      data-show-zero={showZero ? 'true' : undefined}
      aria-label={accessibleName}
      aria-hidden={accessibleName ? ariaHidden : (ariaHidden ?? true)}
    >
      {display}
    </span>
  );
});
