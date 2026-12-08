# Быстрая проверка реализации и приёмки

**Контракт:** [spec.md](spec.md)  
**План:** [plan.md](plan.md)  
**Контракты API:** [contracts/components-api.md](contracts/components-api.md)

## 1. Предусловия

- Node.js 22+, Python 3, Emscripten (`emcc` / `emcmake`) для сборки `box.mjs` и нативного теста C.
- Установленные зависимости (`npm ci`) и Playwright Chromium для браузерных проверок Storybook и витрины.

## 2. Полная сборка и программные проверки

```bash
npm run verify
```

Что проверяется:
1. Контрастность всех текстовых и графических пар (`scripts/check-tokens.py`), включая `accent` на `accent-surface`, `on-accent` на `accent`, `text` на `message-sent`.
2. Генерация токенов, `box_tokens.h`, масок иконок `box_icons.inc`, шрифтов `box_font_*.c` (включая `box_font_badge.c`) и WebAssembly-модуля `box.mjs`.
3. Нативный C-тест `box_test` из поставляемых файлов `dist/native/`: проверка `box_badge` (`0`, `2`, `12`, `99+`, `outlined`, `showZero`), `box_activity_dots` и смены фазы, `box_icon_button(..., BOX_TINTED)` и `box_icon_button_sized`, реальной композиции и смены фаз у `box_orb_ex`, `box_voice_bar`, `box_waiting_pill`, а также `box_page_dots` и `box_chat_bubble`.
4. Проверка словарей RU/EN на совпадение ключей и отсутствие неизвестных `@labelKey`.
5. Проверка списков файлов в архивах `@nearic/tokens`, `@nearic/ui-core`, `@nearic/ui-box` и автономная установка архивов в чистый TypeScript-проект (`scripts/verify-build.mjs`).
6. Модульные тесты каждого компонента `*.test.mjs` в `packages/ui-core` и `packages/ui-box`.

## 3. Браузерная проверка витрины, Storybook, 320 × 240 и живых анимаций

```bash
npm run test:browser --workspace @nearic/box-storybook
```

Что подтверждается:
1. Отдельные страницы витрины (`badge.html`, `activity-dots.html`, `box-orb.html`, `box-voice.html`, `box-waiting.html`, `box-page-dots.html`, `box-chat-bubble.html` + `.en.html`) отображают оформленный пример и варианты без JavaScript и оживают после загрузки.
2. Панель «Параметры» работает на русском и английском (`?lang=en`), в том числе новый вариант `tinted` у `Button` / `IconButton` и `iconSize` у `IconButton`.
3. В ширине `320 × 240` все интерактивные элементы (`IconButton`, `NotificationOrb`, обе части `VoiceBar`, `WaitingPill`, кликабельный `ChatBubble`, интерактивные точки `PageDots`) имеют область касания `≥ 44 × 44 px`, видимый `:focus-visible` и блокируются при `disabled`.
4. **Живые анимации:** на `ActivityDots` (`active=true`), `NotificationOrb` (`pulse=true`), `VoiceBar` (`playing=true`) и `WaitingPill` (`working=true` и `working=false`) пиксели `<canvas>` действительно меняются между кадрами во времени; при переключении флага в `false`, `disabled=true` или эмуляции `prefers-reduced-motion: reduce` кадры перестают меняться.
5. **Качество границ и отсутствие обрезки:** у `NotificationOrb` (`count=2`, `count=12`, `count=128` → `99+`, `pulse=true`) буфер с `bleed` не обрезает бейдж и кольцо пульса, а у `Badge(outlined)` отсутствует полупрозрачный провал альфы на границе с контуром.

## 4. Граница аппаратной проверки

Аппаратная проверка отображения, плавности анимаций и сенсорного отклика на физическом дисплее ESP32-S3-BOX-3B выполняется отдельно при интеграции пакета в репозиторий прошивки `nearic`.
