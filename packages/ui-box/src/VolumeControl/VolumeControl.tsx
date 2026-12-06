import { Card, Icon, IconButton, Progress, Row, Stack, Text } from '@nearic/ui-core';
import { useEffect, useRef, useState } from 'react';
import type { VolumeModule } from './volume.mjs';
import styles from './VolumeControl.module.css';

export interface VolumeControlProps {
  /** @labelKey props.volumeControl.value */
  value: number;
  onChange: (value: number) => void;
  label?: string;
  step?: number;
  disabled?: boolean;
  className?: string;
}
let renderer: Promise<VolumeModule> | undefined;

export function VolumeControl({value, onChange, label='Громкость', step=10, disabled=false, className=''}: VolumeControlProps) {
  const level = Math.max(0, Math.min(value, 100));
  const canvas = useRef<HTMLCanvasElement>(null);
  const [module, setModule] = useState<VolumeModule>();
  useEffect(() => {
    renderer ??= import('./volume.mjs').then(factory => factory.default());
    renderer.then(setModule).catch(error => {
      renderer = undefined;
      console.error('BOX preview unavailable', error);
    });
  }, []);

  // Preserve fractional web inputs. The device reports whole percentages.
  const native = Number.isInteger(level) && Number.isSafeInteger(step) && step > 0 && step <= 100
    ? module : undefined;
  useEffect(() => {
    const target = canvas.current;
    if (!target || !native) return;
    const context = target.getContext('2d');
    if (!context) return;
    const draw = () => {
      const width = target.clientWidth;
      const start = native.ccall('render', 'number', ['number', 'string', 'number', 'number', 'number'],
        [width, label, level, step, Number(disabled)]);
      if (target.width !== width) target.width = width;
      if (!start) {
        context.clearRect(0, 0, width, target.height);
        return;
      }
      const frame = context.createImageData(width, target.height);
      const bytes = native.HEAPU8;
      // LVGL XRGB8888 stores blue first on little-endian WebAssembly.
      for (let i = 0; i < frame.data.length; i += 4) {
        frame.data[i] = bytes[start + i + 2];
        frame.data[i + 1] = bytes[start + i + 1];
        frame.data[i + 2] = bytes[start + i];
        frame.data[i + 3] = 255;
      }
      context.putImageData(frame, 0, 0);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(target);
    draw();
    return () => observer.disconnect();
  }, [native, level, label, step, disabled]);

  function change(direction: number) {
    const delta = native ? native._change(level, step, Number(disabled), direction) : step * direction;
    if (delta) onChange(Math.max(0, Math.min(100, level + delta)));
  }

  // The semantic controls provide static HTML, keyboard input and accessible
  // values. The LVGL frame paints over them without intercepting input.
  return <Card className={['nr-volume', 'box-volume', styles.root, className].join(' ')}>
    <Stack className={styles.content}>
      <Row className={'nr-volume-title ' + styles.title}><Icon name="volume" tone="sound"/><Text variant="heading">{label}</Text>
        <output className={'nr-trailing ' + styles.value} aria-live="polite">{level}%</output></Row>
      <Row className={'nr-volume-rail ' + styles.rail}>
        <IconButton name="minus" label="Убавить громкость" data-step={-step} disabled={disabled || level<=0} onClick={()=>change(-1)}/>
        <Progress label={label} value={level}/>
        <IconButton name="plus" label="Прибавить громкость" data-step={step} disabled={disabled || level>=100} onClick={()=>change(1)}/>
      </Row>
    </Stack>
    {native && <canvas ref={canvas} className={styles.frame} height={94} aria-hidden="true"/>}
  </Card>;
}
