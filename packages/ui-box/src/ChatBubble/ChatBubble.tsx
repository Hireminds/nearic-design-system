import type { RefCallback } from 'react';
import { Icon, Text } from '@nearic/ui-core';
import { useWidget } from '../../bridge.js';
import styles from './ChatBubble.module.css';

export interface ChatBubbleProps {
  text: string;
  /** @labelKey props.chatBubble.direction */
  direction?: 'incoming' | 'outgoing';
  /** @labelKey props.chatBubble.actionLabel */
  actionLabel?: string;
  /** @labelKey props.chatBubble.actionIcon */
  actionIcon?: 'next' | 'wave' | 'check';
  /** @labelKey props.chatBubble.actionTone */
  actionTone?: 'accent' | 'sound' | 'muted';
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ChatBubble({
  text,
  direction = 'incoming',
  actionLabel = '',
  actionIcon,
  actionTone = 'accent',
  disabled = false,
  onClick,
  className = '',
}: ChatBubbleProps) {
  const ref = useWidget<HTMLElement>('ChatBubble');
  const interactive = Boolean(onClick);
  const trailing = actionIcon === 'next';
  const classes = [
    'nr-chat-bubble',
    styles.root,
    direction === 'outgoing' ? styles.outgoing : styles.incoming,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <Text>{text}</Text>
      {actionLabel && (
        <span className={styles.meta} data-tone={actionTone}>
          {actionIcon && !trailing && <Icon name={actionIcon} size="small" />}
          <Text variant="label">{actionLabel}</Text>
          {actionIcon && trailing && <Icon name={actionIcon} size="small" />}
        </span>
      )}
    </>
  );

  const dataProps = {
    'data-box-compound': '',
    'data-variant': direction,
    'data-text': text,
    'data-action-label': actionLabel,
    'data-action-icon': actionIcon ?? '',
    'data-action-tone': actionTone,
  };

  if (interactive) {
    return (
      <button
        ref={ref as RefCallback<HTMLButtonElement>}
        type="button"
        className={classes}
        disabled={disabled}
        onClick={onClick}
        {...dataProps}
      >
        {content}
      </button>
    );
  }

  return (
    <div ref={ref as RefCallback<HTMLDivElement>} className={classes} {...dataProps}>
      {content}
    </div>
  );
}
