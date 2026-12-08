import { Icon } from '@nearic/ui-core';
import { useWidget } from '../../bridge.js';
import styles from './VoiceBar.module.css';

export interface VoiceBarProps {
  label?: string;
  /** @labelKey props.voiceBar.stopLabel */
  stopLabel?: string;
  /** @labelKey props.voiceBar.playing */
  playing?: boolean;
  disabled?: boolean;
  onOpen: () => void;
  onStop: () => void;
  className?: string;
}

const BARS = [6, 12, 18, 22, 15, 24, 17, 11, 6] as const;

export function VoiceBar({
  label = 'Агент говорит. Открыть переписку',
  stopLabel = 'Остановить озвучку',
  playing = true,
  disabled = false,
  onOpen,
  onStop,
  className = '',
}: VoiceBarProps) {
  return (
    <div
      ref={useWidget<HTMLDivElement>('VoiceBar')}
      className={['nr-voice-bar', styles.root, className].filter(Boolean).join(' ')}
      data-box-compound=""
      data-playing={playing && !disabled ? 'true' : undefined}
    >
      <button
        type="button"
        className={styles.open}
        aria-label={label}
        disabled={disabled}
        onClick={onOpen}
      >
        <span className={styles.wave} aria-hidden="true">
          {BARS.map((height, index) => (
            <i key={index} style={{ height }} />
          ))}
        </span>
      </button>
      <button
        type="button"
        className={styles.stop}
        aria-label={stopLabel}
        disabled={disabled}
        onClick={onStop}
      >
        <span className={styles.stopCircle} aria-hidden="true">
          <Icon name="stop" size="small" />
        </span>
      </button>
    </div>
  );
}
