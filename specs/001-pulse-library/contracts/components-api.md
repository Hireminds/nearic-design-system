# Контракты интерфейсов: TypeScript (`@nearic/ui-core`, `@nearic/ui-box`) и C/LVGL (`box_ui.h`)

**Контракт:** [spec.md](spec.md)  
**План:** [plan.md](plan.md)

## 1. Публичные TypeScript-интерфейсы (`@nearic/ui-core`)

```ts
export type BadgeTone = 'accent' | 'neutral' | 'error';

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  count: number;
  max?: number;        // default: 99
  tone?: BadgeTone;    // default: 'accent'
  outlined?: boolean;  // default: false
  showZero?: boolean;  // default: false
  label?: string;
}

export type ActivityDotsTone = 'accent' | 'neutral';

export interface ActivityDotsProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  active?: boolean;        // default: true
  tone?: ActivityDotsTone; // default: 'accent'
  label?: string;
}

export type ButtonVariant = 'primary' | 'secondary' | 'tinted' | 'quiet' | 'destructive';

// IconButtonProps дополняется:
// iconSize?: IconProps['size']; // default: 'regular'

// iconNames включает: 'question', 'stop' (наряду с существующими именами).
```

## 2. Публичные TypeScript-интерфейсы профиля BOX (`@nearic/ui-box`)

- Переэкспортирует все атомы из `@nearic/ui-core`, оборачивая `Badge` и `ActivityDots` в нативный LVGL-мост `native(...)` наравне с `Button`, `Icon`, `IconButton`, `StatusIndicator` и др.
- Составные блоки BOX:
  - `NotificationOrbProps`: `{ icon: IconName; count: number; label: string; pulse?: boolean; disabled?: boolean; onClick?: () => void; className?: string }`
  - `VoiceBarProps`: `{ playing?: boolean; levels?: readonly number[]; openLabel?: string; stopLabel?: string; disabled?: boolean; onOpen?: () => void; onStop?: () => void; className?: string }` *(при сохранении совместимости: если передан прежний необязательный `label`, либо переход на `openLabel` — проверяем потребителей в `nearic-service`)*
  - `WaitingPillProps`: `{ label?: string; working?: boolean; workingLabel?: string; disabled?: boolean; onClick?: () => void; className?: string }`
  - `PageDotsProps`: `{ count: number; active: number; accentIndex?: number; labels?: readonly string[]; disabled?: boolean; onSelect?: (index: number) => void; className?: string }`
  - `ChatBubbleProps`: `{ text: string; direction?: 'incoming' | 'outgoing'; actionLabel?: string; actionIcon?: IconName; actionTone?: 'accent' | 'muted' | 'sound'; disabled?: boolean; onClick?: () => void; className?: string }`

> **Примечание по совместимости `VoiceBar`:** действующий потребитель `nearic-service` передавал `label` и `onOpen`/`onStop` (сейчас обязательные `onOpen`/`onStop` становятся необязательными по контракту, а `openLabel` принимается как основное свойство с обратной поддержкой `openLabel ?? 'Открыть переписку'`).

## 3. Публичный C/LVGL-интерфейс (`packages/ui-box/native/box_ui.h`)

```c
typedef enum { BOX_PRIMARY, BOX_SECONDARY, BOX_TINTED, BOX_QUIET, BOX_DESTRUCTIVE } box_variant_t;
typedef enum { BOX_BADGE_ACCENT, BOX_BADGE_NEUTRAL, BOX_BADGE_ERROR } box_badge_tone_t;

// Общие атомы:
lv_obj_t *box_icon_button(lv_obj_t *parent, const char *name, box_variant_t variant);
lv_obj_t *box_icon_button_sized(lv_obj_t *parent, const char *name, box_icon_size_t size, box_variant_t variant);

lv_obj_t *box_badge(lv_obj_t *parent, int32_t count, int32_t max_count,
                    box_badge_tone_t tone, bool outlined, bool show_zero,
                    const lv_font_t *font);

lv_obj_t *box_activity_dots(lv_obj_t *parent, bool active, uint32_t color);
void box_activity_dots_set_phase(lv_obj_t *dots, uint32_t phase_ms);

// Составные блоки экранов агента (собираются из атомов выше):
lv_obj_t *box_orb(lv_obj_t *parent, const char *icon_name, int32_t count, const lv_font_t *badge_font);
lv_obj_t *box_orb_ex(lv_obj_t *parent, const char *icon_name, box_icon_size_t icon_size,
                     int32_t count, bool pulse, const lv_font_t *badge_font);
void box_orb_set_phase(lv_obj_t *orb, uint32_t phase_ms);

box_voice_bar_t box_voice_bar(lv_obj_t *parent);
void box_voice_bar_set_playing(const box_voice_bar_t *bar, bool playing);
void box_voice_bar_set_levels(const box_voice_bar_t *bar, const uint8_t levels[BOX_VOICE_BARS]);
void box_voice_bar_set_phase(const box_voice_bar_t *bar, uint32_t phase_ms);

lv_obj_t *box_waiting_pill(lv_obj_t *parent, const char *label, const char *working_label,
                           const lv_font_t *control_font, const lv_font_t *label_font);
void box_waiting_pill_set_phase(lv_obj_t *pill, uint32_t phase_ms);

lv_obj_t *box_page_dots(lv_obj_t *parent, int32_t count, int32_t active, int32_t accent_index);
lv_obj_t *box_chat_bubble(lv_obj_t *parent, const char *text, box_bubble_dir_t dir,
                          bool clickable, const char *action_label, const char *action_icon,
                          uint32_t action_color, const lv_font_t *body_font, const lv_font_t *label_font);
```

- Прежние сигнатуры `box_icon_button`, `box_orb`, `box_voice_bar` сохраняют обратную совместимость для существующих вызовов C (`test.c` и прошивки).
- В `box_tokens.h` экспортируется `BOX_TYPE_BADGE`, в комплект `dist/native/` добавляется `box_font_badge.c`.

## 4. Мост WebAssembly (`native/web/widgets.c` ↔ `packages/ui-box/bridge.ts`)

- Экспортируется `widget_frame(kind, w, h, text, extra, style, other, color, value, maximum, flags, phase_ms)` (прежний `widget(...)` вызывает `widget_frame(..., 0)`).
- Для анимированных виджетов (`ActivityDots`, `NotificationOrb`, `VoiceBar`, `WaitingPill`) `bridge.ts` создаёт встроенный `<canvas class="nr-lvgl-canvas" aria-hidden="true">` и обновляет кадры по `requestAnimationFrame` (~24 fps) при активной анимации, видимости в viewport и отсутствии `prefers-reduced-motion: reduce`.
- Для `NotificationOrb` к размеру кадра добавляется внешнее поле `bleed = 10 px` (итого `64 × 64 px`, центрировано поверх кнопки `44 × 44 px`), чтобы `Badge(outlined)` и кольцо пульса не обрезались.
