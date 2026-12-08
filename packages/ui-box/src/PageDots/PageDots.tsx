import { useWidget } from '../../bridge.js';
import styles from './PageDots.module.css';

export interface PageDotsProps {
  /** @labelKey props.pageDots.count */
  count: number;
  /** @labelKey props.pageDots.active */
  active: number;
  /** @labelKey props.pageDots.accentIndex */
  accentIndex?: number;
  labels?: readonly string[];
  disabled?: boolean;
  onSelect?: (index: number) => void;
  className?: string;
}

export function PageDots({
  count,
  active,
  accentIndex = -1,
  labels,
  disabled = false,
  onSelect,
  className = '',
}: PageDotsProps) {
  const total = Math.max(1, Math.trunc(count));
  const current = Math.max(0, Math.min(total - 1, Math.trunc(active)));
  const accent = accentIndex >= 0 && accentIndex < total ? Math.trunc(accentIndex) : -1;

  return (
    <nav
      ref={useWidget<HTMLElement>('PageDots')}
      aria-label="Экраны"
      className={['nr-page-dots', styles.root, className].filter(Boolean).join(' ')}
      data-box-compound=""
      data-count={total}
      data-active={current}
      data-accent={accent}
      data-disabled={disabled ? 'true' : undefined}
    >
      {Array.from({ length: total }, (_, index) => {
        const isCurrent = index === current;
        const isAccent = !isCurrent && index === accent;
        return (
          <button
            key={index}
            type="button"
            className={styles.slot}
            aria-label={labels?.[index] ?? `Экран ${index + 1}`}
            aria-current={isCurrent ? 'page' : undefined}
            disabled={disabled}
            onClick={() => {
              if (!disabled) onSelect?.(index);
            }}
          >
            <span
              className={styles.dot}
              data-current={isCurrent ? 'true' : undefined}
              data-accent={isAccent ? 'true' : undefined}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </nav>
  );
}
