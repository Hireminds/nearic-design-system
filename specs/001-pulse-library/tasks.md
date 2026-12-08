# Задачи библиотеки и документации

- [x] T001 Перенести публичные компоненты в единый формат папок, добавить Card, проверить совместимость экспортов и установку архивов. [HIR-433](https://linear.app/hireminds/issue/HIR-433)
- [x] T002 Собирать витрину BOX и Storybook из одних историй и метаданных и проверить ссылки и состояния. [HIR-434](https://linear.app/hireminds/issue/HIR-434)
- [x] T003 Вывести контролы из свойств и словарей, проверить блокировку, двусторонние изменения и локализацию. [HIR-435](https://linear.app/hireminds/issue/HIR-435)
- [x] T004 Применить общую организацию в репозитории приватной библиотеки Web и проверить закрытую витрину. [HIR-436](https://linear.app/hireminds/issue/HIR-436)
- [x] T005 Оформить типизированные контролы живых примеров BOX и Web, проверить выбор типа, клавиатуру и мобильную ширину. [HIR-438](https://linear.app/hireminds/issue/HIR-438)
- [x] T006 Разместить параметры живого примера сбоку в широком блоке и в раскрывающейся строке в узком. Проверить Slider и Button, клавиатуру и сохранение значений. [HIR-439](https://linear.app/hireminds/issue/HIR-439)
- [x] T007 Предсобрать основной пример и варианты Button из историй и сравнить время появления и первого редактирования на холодной мобильной загрузке. [HIR-442](https://linear.app/hireminds/issue/HIR-442)
- [x] T008 Расширить предсборку на каждый атом и составной блок, проверить все варианты, ссылки, интерактивность и скорость загрузки. [HIR-443](https://linear.app/hireminds/issue/HIR-443)

- [x] T009 Перенести полный профиль BOX на C/LVGL, включая VolumeControl, собрать токены и браузерные образцы, проверить поставку и подключение к независимым макетам галереи. [HIR-468](https://linear.app/hireminds/issue/HIR-468)

## Атомы, живые C/LVGL-анимации и составные блоки экранов агента BOX ([HIR-557](https://linear.app/hireminds/issue/HIR-557))

### Фаза 1: Токены, шрифт счётчика и чистота масок иконок

- [X] T010 Добавить токен `type.badge` (`data-model.md` §1 `type.badge`) в `packages/tokens/tokens.json` и его описание в `catalog/token-notes.json`; обновить `scripts/build-box-fonts.mjs`, `packages/ui-box/native/web/CMakeLists.txt` и `scripts/verify-build.mjs` для генерации и поставки `box_font_badge.c` (`DejaVuSans-Bold`, `11 px`, `--bpp 4`).
- [X] T011 Улучшить растрирование A8-масок иконок (`shapeRendering: 2`, оптическая чёткость штриха для `17–20 px`) в `scripts/build-box-icons.mjs` для чистой отрисовки `question`, `message` и `stop` на сетке 320 × 240.

### Фаза 2: Новые и расширенные общие атомы (`@nearic/ui-core`)

- [X] T012 [P] Реализовать общий атом `Badge` (`data-model.md` §2 `Badge.count`, `Badge.max`, `Badge.tone`, `Badge.outlined`, `Badge.showZero`, `Badge.label`) в `packages/ui-core/src/Badge/` (`Badge.tsx`, `index.ts`, `Badge.module.css`, `Badge.test.mjs`, `component.json`, `docs.md`, `Badge.stories.tsx`, `Badge.example.tsx`) и экспортировать из `packages/ui-core/index.tsx`.
- [X] T013 [P] Реализовать общий атом `ActivityDots` (`data-model.md` §2 `ActivityDots.active`, `ActivityDots.tone`, `ActivityDots.label`) в `packages/ui-core/src/ActivityDots/` (`ActivityDots.tsx`, `index.ts`, `ActivityDots.module.css`, `ActivityDots.test.mjs`, `component.json`, `docs.md`, `ActivityDots.stories.tsx`, `ActivityDots.example.tsx`) и экспортировать из `packages/ui-core/index.tsx`.
- [X] T014 Расширить `Button` (`ButtonVariant` += `'tinted'`, `data-model.md` §2 `Button.variant`) и `IconButton` (`iconSize?: 'small' | 'regular' | 'large'`, `data-model.md` §2 `IconButton.iconSize`) в `packages/ui-core/src/Button/`, `packages/ui-core/src/IconButton/`, обновить `storybook/stories/props.ts` и словари переводов RU/EN.

### Фаза 3: Единый движок живых C/LVGL-анимаций и мост WebAssembly

- [X] T015 Реализовать в `packages/ui-box/native/box_ui.h` и `packages/ui-box/native/box_ui.c`: `BOX_TINTED`, `box_icon_button_sized`, `box_badge` (сплошная сглаженная подложка `BOX_COLORS_CANVAS` вместо `outline_width=2`, чётный `18 × 18 px` + `box_font_badge`), `box_activity_dots` + `box_activity_dots_set_phase`, пересобранные поверх них `box_orb`/`box_orb_ex` + `box_orb_set_phase`, `box_voice_bar` + `box_voice_bar_set_playing` + `box_voice_bar_set_phase`, `box_waiting_pill` + `box_waiting_pill_set_phase`, штатные `lv_anim_t` для прошивки и обновлённый `box_page_dots` (`44 px`, `BOX_COLORS_TRACK`, отличие размера активной точки).
- [X] T016 Расширить `packages/ui-box/native/web/widgets.c` (`widget_frame(..., phase_ms)`), `packages/ui-box/bridge.ts` и `packages/ui-box/native.css`: рендер анимированных виджетов (`ActivityDots`, `NotificationOrb`, `VoiceBar`, `WaitingPill`) напрямую в `<canvas class="nr-lvgl-canvas">` через `requestAnimationFrame` (~24 fps) с автопаузой при неактивном состоянии, `disabled`, `prefers-reduced-motion: reduce` и выходе из viewport, а также внешнее поле `bleed = 10 px` (`64 × 64 px`) для `NotificationOrb`.

### Фаза 4: Пересборка составных блоков BOX, документации и тестов

- [X] T017 Подключить нативные обёртки `Badge` и `ActivityDots` в `packages/ui-box/index.tsx` и пересобрать `packages/ui-box/src/{NotificationOrb,VoiceBar,WaitingPill,PageDots,ChatBubble}/` поверх реальных атомов (`IconButton`, `Badge`, `ActivityDots`), синхронизировав `component.json`, `docs.md` («Предложение»), `*.stories.tsx`, `*.test.mjs`, `*.example.tsx` и `docs/box-native.md`.
- [X] T018 Расширить `packages/ui-box/native/web/test.c`, `scripts/verify-build.mjs` и `storybook/tests/browser.mjs` проверками новых экспортов, композиции, геометрии `≥ 44 × 44 px` на `320 × 240`, отсутствия обрезки и шва `NotificationOrb`, а также реальной смены кадров анимации и её остановки.

### Фаза 5: Полная верификация и превью-выпуск `0.1.0-preview.8`

- [X] T019 Выполнить `npm run verify` и `npm run test:browser --workspace @nearic/box-storybook`, проверить визуальные скриншоты крупным планом, обновить версию до `0.1.0-preview.8`, опубликовать превью каталога `box-0.1.0-preview.8`, обновить PR #9 и задачу [HIR-557](https://linear.app/hireminds/issue/HIR-557).

