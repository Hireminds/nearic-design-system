import { Icon, type IconName } from '@nearic/ui-core';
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
  const display = count > 99 ? '99+' : String(Math.max(0, count));
  return (
    <button
      ref={useWidget<HTMLButtonElement>('NotificationOrb')}
      type="button"
      className={['nr-orb', styles.root, className].filter(Boolean).join(' ')}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      data-box-compound=""
      data-box-icon={icon}
      data-count={Math.max(0, Math.trunc(count))}
      data-pulse={pulse && !disabled ? 'true' : undefined}
    >
      {pulse && !disabled && <span className={styles.pulse} data-orb-pulse="" aria-hidden="true" />}
      <span className={styles.circle} aria-hidden="true">
        <Icon name={icon} size={icon === 'message' ? 'small' : 'large'} />
      </span>
      {count > 0 && (
        <span className={styles.badge} data-wide={count > 9 ? 'true' : undefined} aria-hidden="true">
          {display}
        </span>
      )}
    </button>
  );
}
