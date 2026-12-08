import { IconButton } from '@nearic/ui-core';
import { useWidget } from '../../bridge.js';
import styles from './VoiceBar.module.css';

export interface VoiceBarProps {
  /** @labelKey props.voiceBar.openLabel */
  openLabel?: string;
  label?: string;
  /** @labelKey props.voiceBar.stopLabel */
  stopLabel?: string;
  /** @labelKey props.voiceBar.playing */
  playing?: boolean;
  /** @labelKey props.voiceBar.levels */
  levels?: readonly number[];
  disabled?: boolean;
  onOpen?: () => void;
  onStop?: () => void;
  className?: string;
}

const DEFAULT_BARS = [6, 12, 18, 22, 15, 24, 17, 11, 6] as const;

export function VoiceBar({
  openLabel,
  label,
  stopLabel = 'Остановить озвучку',
  playing = true,
  levels,
  disabled = false,
  onOpen,
  onStop,
  className = '',
}: VoiceBarProps) {
  const resolvedOpenLabel = openLabel ?? label ?? 'Открыть переписку';
  const hasLevels = Array.isArray(levels) && levels.length === 9;
  const bars = hasLevels
    ? levels.map(value => {
        const clamped = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 0;
        return Math.round(4 + (clamped * 20) / 100);
      })
    : DEFAULT_BARS;
  const serializedLevels = hasLevels
    ? levels.map(value => (Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 0)).join(',')
    : undefined;

  return (
    <div
      ref={useWidget<HTMLDivElement>('VoiceBar')}
      className={['nr-voice-bar', styles.root, className].filter(Boolean).join(' ')}
      data-box-compound=""
      data-playing={playing && !disabled ? 'true' : undefined}
      data-levels={serializedLevels}
    >
      <button
        type="button"
        className={styles.open}
        aria-label={resolvedOpenLabel}
        disabled={disabled}
        onClick={onOpen}
      >
        <span className={styles.wave} aria-hidden="true">
          {bars.map((height, index) => (
            <i key={index} style={{ height }} />
          ))}
        </span>
      </button>
      <IconButton
        name="stop"
        label={stopLabel}
        variant="secondary"
        iconSize="small"
        disabled={disabled}
        onClick={onStop}
        className={styles.stop}
      />
    </div>
  );
}
