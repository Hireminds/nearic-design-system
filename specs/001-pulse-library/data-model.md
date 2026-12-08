# Модель данных, токенов и состояний

**Контракт:** [spec.md](spec.md)  
**План:** [plan.md](plan.md)

## 1. Общие и тематические токены

| Группа | Ключ | База (`@nearic/tokens`) | BOX (`@nearic/ui-box`) | Назначение |
| --- | --- | --- | --- | --- |
| `type` | `badge` *(новый)* | `11px` | *(наследуется)* | Компактный полужирный шрифт числовых счётчиков (`Badge`, `box_font_badge.c`, `DejaVuSans-Bold`, `--bpp 4`) |
| `colors` | `accent-surface` | `#233831` | `#203d36` | Подложка варианта `'tinted'` у `Button`/`IconButton` и `NotificationOrb` |
| `colors` | `message-sent` | *(только BOX)* | `#006dbf` | Фон исходящего пузыря `ChatBubble` (контраст с `colors.text` ≥ 4,5:1) |
| `colors` | `track` | `#48514c` | `#4b5050` | Неактивная точка `PageDots` (вместо зашитого `#626566`) |
| `size` | `touch` | `44px` | *(наследуется)* | Минимальная область касания интерактивных элементов, включая `IconButton`, `NotificationOrb`, `VoiceBar`, `WaitingPill`, `PageDots` |
| `size` | `control` | `38px` | `36px` | Видимый круг `IconButton` и `NotificationOrb`, высота капсулы `WaitingPill` |

## 2. Сущности компонентов и их состояния

### `Badge` (`@nearic/ui-core` + `@nearic/ui-box`)
- **Поля:** `count: number`, `max: number = 99`, `tone: 'accent' | 'neutral' | 'error' = 'accent'`, `outlined: boolean = false`, `showZero: boolean = false`, `label?: string`, `className?: string`.
- **Правила форматирования:**
  - `count <= 0 && !showZero` → элемент не рендерится (`null`).
  - `count <= 0 && showZero` → отображается `"0"`.
  - `count > max` (при `max >= 1`) → отображается `${Math.trunc(max)}+`.
  - Иначе → `${Math.trunc(count)}`.
- **Доступность:** при заданном `label` или `aria-label` доступен скринридеру; без них имеет `aria-hidden="true"`.

### `ActivityDots` (`@nearic/ui-core` + `@nearic/ui-box`)
- **Поля:** `active: boolean = true`, `tone: 'accent' | 'neutral' = 'accent'`, `label?: string`, `className?: string`.
- **Цикл фазы (1400 ms):** 3 точки `4 × 4 px` с шагом `4 px`. При `active=true` и без `prefers-reduced-motion: reduce` непрозрачность каждой точки `i ∈ {0, 1, 2}` меняется волной `[75..255]` со сдвигом фазы `220 ms`; при `active=false` фиксируется статичная непрозрачность `230`.
- **Доступность:** при заданном `label` получает `role="status"` и `aria-label={label}`; иначе `aria-hidden="true"`.

### `Button` / `IconButton` (расширение)
- **`ButtonVariant`:** `'primary' | 'secondary' | 'tinted' | 'quiet' | 'destructive'` (дефолты: `Button` → `'primary'`, `IconButton` → `'secondary'`).
- **`IconButtonProps`:** добавляется `iconSize?: 'small' | 'regular' | 'large'` (дефолт `'regular'`).
- **Оформление `'tinted'`:** фон `colors.accent-surface`, текст/иконка `colors.accent`, внутренняя рамка 1 px `colors.accent` (30 % непрозрачности), без лишнего тёмного внешнего `outline`.

### Составные блоки профиля BOX (`@nearic/ui-box`)

| Блок | `id` в каталоге | Атомы (`uses`) | Анимация в C/LVGL (период) | Условия остановки анимации |
| --- | --- | --- | --- | --- |
| `NotificationOrb` | `box-orb` | `icon-button`, `icon`, `badge` | Расходящееся кольцо `36 → 52 px` + мягкий отклик рамки (`2600 ms`), буфер с `bleed=10 px` | `pulse=false`, `disabled=true`, `prefers-reduced-motion: reduce`, вне экрана |
| `VoiceBar` | `box-voice` | `icon-button`, `icon`, `row` | 9 независимых полос (`660..960 ms`, `36..100 %` высоты) или фиксированные `levels` | `playing=false`, заданы `levels`, `disabled=true`, `prefers-reduced-motion: reduce`, вне экрана |
| `WaitingPill` | `box-waiting` | `activity-dots`, `icon`, `text`, `button` | `working=true`: `ActivityDots` (`1400 ms`); `working=false`: дыхание одиночной точки (`2400 ms`) | `disabled=true`, `prefers-reduced-motion: reduce`, вне экрана |
| `PageDots` | `box-page-dots` | `row` | Нет (смена активного индекса, активная точка `8 px`, остальные `6 px`, область касания `44 × 44 px`) | — |
| `ChatBubble` | `box-chat-bubble` | `icon`, `text`, `row` | Нет (интерактивное нажатие при `onClick`) | — |
