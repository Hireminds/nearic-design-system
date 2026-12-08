import { ActivityDots, Icon, Text } from '@nearic/ui-core';
import { useWidget } from '../../bridge.js';
import styles from './WaitingPill.module.css';

export interface WaitingPillProps {
  label?: string;
  /** @labelKey props.waitingPill.working */
  working?: boolean;
  /** @labelKey props.waitingPill.workingLabel */
  workingLabel?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function WaitingPill({
  label = 'Ждёт ответа',
  working = false,
  workingLabel = 'В работе',
  disabled = false,
  onClick,
  className = '',
}: WaitingPillProps) {
  const workText = working ? workingLabel : '';
  return (
    <button
      ref={useWidget<HTMLButtonElement>('WaitingPill')}
      type="button"
      className={['nr-waiting-pill', styles.root, className].filter(Boolean).join(' ')}
      disabled={disabled}
      onClick={onClick}
      data-box-compound=""
      data-label={label}
      data-working={workText}
    >
      <span className={styles.pill}>
        {workText ? (
          <>
            <ActivityDots active={!disabled} tone="accent" />
            <Text variant="label" muted>
              {workText}
            </Text>
            <span className={styles.sep} aria-hidden="true">
              ·
            </span>
          </>
        ) : (
          <span className={styles.dot} aria-hidden="true" />
        )}
        <Text variant="control">{label}</Text>
        <Icon name="next" size="small" />
      </span>
    </button>
  );
}
