import * as React from 'react';
import { classNames } from '../classNames.js';
import styles from './Icon.module.css';

import paths from './paths.json';

export type IconName = typeof iconNames[number];
export const iconNames = Object.freeze(Object.keys(paths) as (keyof typeof paths)[]);
export type Tone = 'inherit' | 'neutral' | 'network' | 'sound' | 'info' | 'success' | 'warning' | 'error';

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'name' | 'children'> {
  name: IconName;
  label?: string;
  tone?: Tone;
  size?: 'small' | 'regular' | 'large';
}

export const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon(
  {name, label, tone='inherit', size='regular', className, ...props}, ref
) {
  const accessibleLabel = label || props['aria-label'];
  const labeled = !!(accessibleLabel || props['aria-labelledby']);
  return <svg {...props} ref={ref} className={classNames('nr-icon', styles.root, className)} viewBox="0 0 24 24"
    data-size={size} data-tone={tone} focusable="false" aria-hidden={labeled ? undefined : true}
    role={labeled ? 'img' : undefined} aria-label={accessibleLabel}><path d={paths[name]}/></svg>;
});
