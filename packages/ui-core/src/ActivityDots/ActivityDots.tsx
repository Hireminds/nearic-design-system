import * as React from 'react';
import { classNames } from '../classNames.js';
import styles from './ActivityDots.module.css';

export type ActivityDotsTone = 'accent' | 'neutral';

export interface ActivityDotsProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** @labelKey props.activityDots.active */
  active?: boolean;
  tone?: ActivityDotsTone;
  label?: string;
}

export const ActivityDots = React.forwardRef<HTMLSpanElement, ActivityDotsProps>(function ActivityDots(
  {
    active = true,
    tone = 'accent',
    label,
    className,
    role,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    ...props
  },
  ref,
) {
  const accessibleName = label ?? ariaLabel;
  return (
    <span
      {...props}
      ref={ref}
      className={classNames('nr-activity-dots', styles.root, className)}
      data-active={active ? 'true' : 'false'}
      data-tone={tone}
      role={accessibleName ? (role ?? 'status') : role}
      aria-label={accessibleName}
      aria-hidden={accessibleName ? ariaHidden : (ariaHidden ?? true)}
    >
      <i className={styles.dot} aria-hidden="true" />
      <i className={styles.dot} aria-hidden="true" />
      <i className={styles.dot} aria-hidden="true" />
    </span>
  );
});
