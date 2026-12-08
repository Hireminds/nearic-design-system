import { Badge, IconButton, type IconName } from '@nearic/ui-core';
import { useWidget } from '../../bridge.js';
import styles from './NotificationOrb.module.css';

export interface NotificationOrbProps {
  icon: IconName;
  /** @labelKey props.notificationOrb.count */
  count: number;
  label: string;
  /** @labelKey props.notificationOrb.pulse */
  pulse?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function NotificationOrb({
  icon,
  count,
  label,
  pulse = false,
  disabled = false,
  onClick,
  className = '',
}: NotificationOrbProps) {
  const clamped = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
  const iconSize = icon === 'message' ? 'regular' : 'large';

  return (
    <span
      ref={useWidget<HTMLSpanElement>('NotificationOrb')}
      className={['nr-orb', styles.root, className].filter(Boolean).join(' ')}
      data-box-compound=""
      data-box-icon={icon}
      data-count={clamped}
      data-pulse={pulse && !disabled ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      {pulse && !disabled && <span className={styles.pulse} aria-hidden="true" />}
      <IconButton
        name={icon}
        label={label}
        variant="tinted"
        iconSize={iconSize}
        disabled={disabled}
        onClick={onClick}
        className={styles.button}
      />
      <Badge count={clamped} tone="accent" outlined className={styles.badge} />
    </span>
  );
}
