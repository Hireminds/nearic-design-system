import { useEffect, useRef, useState, useCallback, type ForwardedRef } from 'react';
import type { BoxModule } from './box.mjs';
import './native.css';

let renderer: Promise<BoxModule> | undefined;
export function useRenderer() {
  const [module, setModule] = useState<BoxModule>();
  useEffect(() => {
    let active = true;
    renderer ??= import('./box.mjs').then(factory => factory.default());
    renderer.then(value => { if (active) setModule(value); }).catch(error => {
      renderer = undefined;
      console.error('BOX preview unavailable', error);
    });
    return () => { active = false; };
  }, []);
  return module;
}

export function copyFrame(module: BoxModule, start: number, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const image = ctx.createImageData(canvas.width, canvas.height);
  const bytes = module.HEAPU8;
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i] = bytes[start + i + 2];
    image.data[i + 1] = bytes[start + i + 1];
    image.data[i + 2] = bytes[start + i];
    image.data[i + 3] = bytes[start + i + 3];
  }
  ctx.putImageData(image, 0, 0);
  return true;
}

export function supportsText(text: string) {
  return text.length <= 4096 && !/[^\t\n\r\u0020-\u007e\u00a0-\u00ff\u0400-\u045f\u2010-\u2026\u2116\u2190-\u2193]/u.test(text);
}

// A layout observer and a React commit can report the same frame. Avoid
// rebuilding the LVGL tree and encoding a PNG twice, especially for timers.
const lastFrame = new WeakMap<Element, string>();
const liveCanvases = new WeakMap<Element, HTMLCanvasElement>();
const phaseOrigins = new WeakMap<Element, number>();

const LIVE_KINDS = new Set(['ActivityDots', 'NotificationOrb', 'VoiceBar', 'WaitingPill']);
const FRAME_INTERVAL_MS = 40; // ~25 fps for live LVGL animations

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getBleed(kind: string) {
  return kind === 'NotificationOrb' ? 10 : 0;
}

function shouldAnimate(el: HTMLElement | SVGSVGElement, kind: string) {
  if (!LIVE_KINDS.has(kind) || prefersReducedMotion()) return false;
  if (kind === 'ActivityDots') return el.dataset.active === 'true';
  if (kind === 'NotificationOrb') {
    const disabled = el.dataset.disabled === 'true' || Boolean(el.querySelector<HTMLButtonElement>('button')?.disabled);
    return el.dataset.pulse === 'true' && !disabled;
  }
  if (kind === 'VoiceBar') {
    const stopButton = el.querySelector<HTMLButtonElement>('button');
    return el.dataset.playing === 'true' && !el.dataset.levels && !stopButton?.disabled;
  }
  if (kind === 'WaitingPill') {
    return !(el instanceof HTMLButtonElement && el.disabled);
  }
  return false;
}

function ensureLiveCanvas(el: HTMLElement, bleed: number) {
  let canvas = liveCanvases.get(el);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'nr-lvgl-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.boxCanvas = '';
    liveCanvases.set(el, canvas);
  }
  if (canvas.parentElement !== el) {
    el.appendChild(canvas);
  }
  el.style.setProperty('--box-bleed', bleed + 'px');
  return canvas;
}

function removeLiveCanvas(el: HTMLElement | SVGSVGElement) {
  const canvas = liveCanvases.get(el);
  if (canvas && canvas.parentElement === el) {
    canvas.remove();
  }
  liveCanvases.delete(el);
}

function draw(module: BoxModule, el: HTMLElement | SVGSVGElement, kind: string, phaseMs = -1) {
  const call = (name: string, ...args: (number | string)[]) =>
    module.ccall(name, 'number', args.map(v => typeof v), args);
  const css = getComputedStyle(el);
  const [r, g, b] = (css.color.match(/\d+/g) || []).map(Number);
  let color = (r << 16) | (g << 8) | b;
  let text = kind === 'Card' || kind === 'NotificationOrb' || kind === 'VoiceBar'
    || kind === 'PageDots' || kind === 'Badge' || kind === 'ActivityDots'
    ? ''
    : el.textContent ?? '';
  let extra = el.dataset.boxIcon ?? '';
  if (kind === 'Button' || kind === 'Link') extra = el.querySelector<SVGElement>('[data-box-icon]')?.dataset.boxIcon ?? '';
  let style = el.dataset.variant ?? '';
  let other = '';
  let value = 0, maximum = 0;
  let flags = el.firstChild instanceof SVGElement ? 1 : 0;
  if (css.textAlign === 'right' || css.textAlign === 'end') flags |= 2;
  if (css.textAlign === 'center') flags |= 4;
  if (kind === 'DecisionActions') {
    const [a, b] = el.querySelectorAll('button');
    text = a.textContent ?? '';
    extra = b.textContent ?? '';
    style = a.dataset.variant!;
    other = b.dataset.variant!;
    if (a.disabled) flags |= 8;
  } else if (kind === 'NetworkRow') {
    text = el.querySelector('[data-field=connection]')!.textContent ?? '';
    value = Number(el.dataset.network === 'online');
  } else if (kind === 'Badge') {
    value = Number(el.dataset.count ?? 0);
    maximum = Number(el.dataset.max ?? 99);
    style = el.dataset.tone ?? 'accent';
    if (el.dataset.outlined === 'true') flags |= 16;
    if (el.dataset.showZero === 'true') flags |= 32;
  } else if (kind === 'ActivityDots') {
    style = el.dataset.tone ?? 'accent';
    if (el.dataset.active === 'true') flags |= 16;
  } else if (kind === 'IconButton') {
    other = el.dataset.iconSize ?? 'regular';
    if (el instanceof HTMLButtonElement && el.disabled) flags |= 8;
  } else if (kind === 'Button') {
    if (el instanceof HTMLButtonElement && el.disabled) flags |= 8;
  } else if (kind === 'NotificationOrb') {
    value = Number(el.dataset.count ?? 0);
    if (el.dataset.pulse === 'true') flags |= 16;
    const disabled = el.dataset.disabled === 'true' || Boolean(el.querySelector<HTMLButtonElement>('button')?.disabled);
    if (disabled) flags |= 8;
  } else if (kind === 'VoiceBar') {
    extra = el.dataset.levels ?? '';
    if (el.dataset.playing === 'true') flags |= 16;
    const stopButton = el.querySelector<HTMLButtonElement>('button');
    if (stopButton?.disabled) flags |= 8;
  } else if (kind === 'WaitingPill') {
    text = el.dataset.label ?? '';
    extra = el.dataset.working ?? '';
    if (el instanceof HTMLButtonElement && el.disabled) flags |= 8;
  } else if (kind === 'PageDots') {
    maximum = Number(el.dataset.count ?? 0);
    value = Number(el.dataset.active ?? 0);
    color = Number(el.dataset.accent ?? -1);
    if (el.dataset.disabled === 'true') flags |= 8;
  } else if (kind === 'ChatBubble') {
    text = el.dataset.text ?? '';
    extra = el.dataset.actionLabel ?? '';
    other = el.dataset.actionIcon ?? '';
    style = el.dataset.variant ?? 'incoming';
    value = el.dataset.actionTone === 'sound' ? 1 : el.dataset.actionTone === 'muted' ? 2 : 0;
    flags = el instanceof HTMLButtonElement ? 1 : 0;
    if (el instanceof HTMLButtonElement && el.disabled) flags |= 8;
  } else if (kind === 'Icon') {
    value = ['small', 'regular', 'large'].indexOf(el.dataset.size!);
  } else if (el instanceof HTMLInputElement) {
    if (kind === 'Switch') value = Number(el.checked);
    else {
      const min = Number(el.min || 0), max = Number(el.max || 100);
      maximum = 100000;
      value = max > min ? Math.round(maximum * (el.valueAsNumber - min) / (max - min)) : 0;
    }
  } else if (el instanceof HTMLProgressElement && el.position >= 0) {
    maximum = 100000;
    value = Math.round(maximum * el.position);
  }
  const set = (key: string, val: string) => el.style.setProperty('--box-' + key, val);
  if (kind === 'Row' || kind === 'Stack') {
    const layout = (property: number) => call('layout', Number(kind === 'Row'), property);
    set('gap', layout(0) + 'px');
    set('direction', layout(1) ? 'column' : 'row');
    set('wrap', layout(2) ? 'wrap' : 'nowrap');
    set('align', layout(3) ? 'center' : 'flex-start');
    el.dataset.lvgl = kind;
    return;
  }
  // Preserve arbitrary user strings outside the bundled font subset. Bound
  // UTF-8 arguments copied to the WASM stack by Emscripten's ccall.
  if ((kind === 'Text' && !text) || !supportsText(text + extra)) {
    delete el.dataset.boxSizing;
    delete el.dataset.boxStatus;
    delete el.dataset.boxBadge;
    delete el.dataset.boxPill;
    delete el.dataset.boxBubble;
    delete el.dataset.lvgl;
    delete el.dataset.lvglLive;
    removeLiveCanvas(el);
    return;
  }
  if (kind === 'StatusIndicator') {
    // Leave two clear pixels on each side, including glyph overhang.
    const width = call('status_width', text) + 4;
    set('status-width', width + 'px');
    set('status-height', call('measure', 'label', text, 0x7fff) + 'px');
    el.dataset.boxStatus = '';
    if (el.clientWidth < width) {
      delete el.dataset.lvgl;
      return;
    }
  }
  if (kind === 'Badge') {
    const bw = call('badge_measure', value, maximum, (flags & 16) ? 1 : 0, (flags & 32) ? 1 : 0, 0);
    const bh = call('badge_measure', value, maximum, (flags & 16) ? 1 : 0, (flags & 32) ? 1 : 0, 1);
    if (bw > 0 && bh > 0) {
      set('badge-width', bw + 'px');
      set('badge-height', bh + 'px');
      el.dataset.boxBadge = '';
    }
  }
  if (kind === 'WaitingPill') {
    const width = call('waiting_pill_width', text, extra) + 4;
    set('pill-width', width + 'px');
    el.dataset.boxPill = '';
  }
  if (kind === 'ChatBubble') {
    const width = call('chat_bubble_measure', text, extra, other, 0) + 2;
    const height = call('chat_bubble_measure', text, extra, other, 1) + 2;
    set('bubble-width', width + 'px');
    set('bubble-height', height + 'px');
    el.dataset.boxBubble = '';
  }
  if (kind === 'Text') {
    set('width', call('measure', style, text, 0) + 'px');
    el.dataset.boxSizing = '';
    set('height', call('measure', style, text, Math.max(1, el.clientWidth)) + 'px');
  }
  if (kind === 'Button' || kind === 'Link') {
    set('label-width', call('measure', 'control', text, 0) + 'px');
  }
  const baseW = el instanceof HTMLElement ? el.offsetWidth : el.clientWidth;
  const baseH = el instanceof HTMLElement ? el.offsetHeight : el.clientHeight;
  if (baseW < 1 || baseH < 1) return;

  const isLive = LIVE_KINDS.has(kind) && el instanceof HTMLElement;
  const bleed = isLive ? getBleed(kind) : 0;
  const w = baseW + bleed * 2;
  const h = baseH + bleed * 2;
  const effectivePhase = phaseMs >= 0 ? phaseMs : -1;
  const args = [kind, w, h, text, extra, style, other, color, value, maximum, flags, effectivePhase];

  if (isLive) {
    const start = call('widget_frame', ...args);
    if (!start) {
      delete el.dataset.boxPill;
      delete el.dataset.lvgl;
      delete el.dataset.lvglLive;
      removeLiveCanvas(el);
      return;
    }
    const canvas = ensureLiveCanvas(el, bleed);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (!copyFrame(module, start, canvas)) return;
    el.dataset.lvgl = kind;
    el.dataset.lvglLive = 'true';
    return;
  }

  const key = JSON.stringify(args);
  if (el.dataset.lvgl === kind && lastFrame.get(el) === key) return;
  const start = call('widget_frame', ...args);
  if (!start) {
    delete el.dataset.boxSizing;
    delete el.dataset.boxBadge;
    delete el.dataset.boxPill;
    delete el.dataset.boxBubble;
    delete el.dataset.lvgl;
    return;
  }
  if (kind === 'DecisionActions') set('secondary', call('decision_width') + 'px');
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  if (!copyFrame(module, start, canvas)) return;
  lastFrame.set(el, key);
  set('frame', 'url("' + canvas.toDataURL() + '")');
  el.dataset.lvgl = kind;
}

// Keep the original element, ref, keyboard behaviour, form submission and
// accessible name. Replace only its paint after a successful native render.
export function useWidget<T extends HTMLElement | SVGSVGElement>(kind: string, forwarded?: ForwardedRef<T>) {
  const module = useRenderer();
  const current = useRef<T | null>(null);
  useEffect(() => {
    const el = current.current;
    if (!module || !el || el.parentElement?.closest('[data-box-compound]')) return;
    let visible = true;
    let raf = 0;
    let lastTick = 0;

    const currentPhase = () => {
      if (!shouldAnimate(el, kind)) return -1;
      let origin = phaseOrigins.get(el);
      if (origin === undefined) {
        // Start slightly offset so even the very first frame shows live motion on orb/wave.
        origin = performance.now() - 240;
        phaseOrigins.set(el, origin);
      }
      return Math.max(0, Math.floor(performance.now() - origin));
    };

    const paint = () => draw(module, el, kind, currentPhase());
    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const tick = (now: number) => {
      raf = 0;
      if (!visible || !shouldAnimate(el, kind)) return;
      if (now - lastTick >= FRAME_INTERVAL_MS) {
        lastTick = now;
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    const syncLoop = () => {
      paint();
      stopLoop();
      if (visible && shouldAnimate(el, kind)) {
        lastTick = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const input = () => queueMicrotask(syncLoop);
    const reset = () => requestAnimationFrame(syncLoop);
    const observer = new ResizeObserver(syncLoop);
    observer.observe(el);
    el.addEventListener('input', input);
    const form = el.closest('form');
    form?.addEventListener('reset', reset);

    let intersection: IntersectionObserver | undefined;
    if (LIVE_KINDS.has(kind) && typeof IntersectionObserver === 'function') {
      intersection = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting);
        syncLoop();
      });
      intersection.observe(el);
    }

    const motionQuery = LIVE_KINDS.has(kind) && typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : undefined;
    motionQuery?.addEventListener('change', syncLoop);

    syncLoop();
    return () => {
      stopLoop();
      observer.disconnect();
      intersection?.disconnect();
      motionQuery?.removeEventListener('change', syncLoop);
      el.removeEventListener('input', input);
      form?.removeEventListener('reset', reset);
    };
  });
  return useCallback((node: T | null) => {
    current.current = node;
    if (typeof forwarded === 'function') return forwarded(node);
    if (forwarded) forwarded.current = node;
  }, [forwarded]);
}
