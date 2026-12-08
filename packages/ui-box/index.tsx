import * as core from '@nearic/ui-core';
import { forwardRef, createElement, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import { useWidget } from './bridge.js';

function native<T extends HTMLElement | SVGSVGElement, P extends object>(
  kind: string, component: ForwardRefExoticComponent<P & RefAttributes<T>>,
) {
  const wrapped = forwardRef<T, P>((props, ref) => createElement(component, {
    ...props, ref: useWidget(kind, ref),
    'data-box-icon': kind === 'Icon' || kind === 'IconButton' ? (props as core.IconProps).name : undefined,
    'data-box-compound': kind === 'Button' || kind === 'Link' ? '' : undefined,
  } as P & RefAttributes<T>));
  wrapped.displayName = kind;
  return wrapped;
}

export * from '@nearic/ui-core';
export * from './src/ChatBubble/index.js';
export * from './src/DecisionActions/index.js';
export * from './src/NetworkRow/index.js';
export * from './src/NotificationOrb/index.js';
export * from './src/PageDots/index.js';
export * from './src/VoiceBar/index.js';
export * from './src/VolumeControl/index.js';
export * from './src/WaitingPill/index.js';
export const ActivityDots: typeof core.ActivityDots = native('ActivityDots', core.ActivityDots);
export const Badge: typeof core.Badge = native('Badge', core.Badge);
export const Button: typeof core.Button = native('Button', core.Button);
export const Card: typeof core.Card = native('Card', core.Card);
export const Icon: typeof core.Icon = native('Icon', core.Icon);
export const IconButton: typeof core.IconButton = native('IconButton', core.IconButton);
export const Link: typeof core.Link = native('Link', core.Link);
export const Progress: typeof core.Progress = native('Progress', core.Progress);
export const Row: typeof core.Row = native('Row', core.Row);
export const Slider: typeof core.Slider = native('Slider', core.Slider);
export const Stack: typeof core.Stack = native('Stack', core.Stack);
export const StatusIndicator: typeof core.StatusIndicator = native('StatusIndicator', core.StatusIndicator);
export const Switch: typeof core.Switch = native('Switch', core.Switch);
export const Text: typeof core.Text = native('Text', core.Text);
