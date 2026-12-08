# Компоненты BOX на C

Пакет `@nearic/ui-box` содержит компоненты и их браузерное представление. Приложение собирает реальные экраны, а галерея независимо компонует макеты и задаёт демонстрационные данные. Макет может показывать будущие функции.

## Подключение LVGL 9.4

Добавьте каталог `dist/native` в путь заголовков. Соберите `box_ui.c` и, для регулятора, `volume.c`. Рядом нужны сгенерированные `box_tokens.h` и `box_icons.inc`. Используются Flex, Grid, изображения A8 и стандартные виджеты LVGL. Для совпадения с превью подключите нужные файлы `box_font_*.c` и объявите шрифты через `LV_FONT_DECLARE`. Сохраните уведомления о лицензиях при распространении.

```c
#include "box_ui.h"

LV_FONT_DECLARE(box_font_control)

static void confirm(lv_event_t *event);

void show_choices(lv_obj_t *parent)
{
    box_decisions_t actions = box_decisions(parent, &box_font_control,
        "Позже", "Продолжить", BOX_SECONDARY, BOX_PRIMARY);
    lv_obj_add_event_cb(actions.primary, confirm, LV_EVENT_CLICKED, NULL);
}
```

| Экспорт BOX | Функции |
| --- | --- |
| Row, Stack, Card | `box_row`, `box_stack`, `box_card` |
| Text, Icon, StatusIndicator, Badge, ActivityDots | `box_text`, `box_title`, `box_icon`, `box_status`, `box_badge` (с `box_font_badge`), `box_activity_dots`, `box_activity_dots_set_phase` |
| Button, IconButton, Link | `box_button`, `box_icon_button`, `box_icon_button_sized` (включая `BOX_TINTED`), `box_link`. Для значка с подписью есть `box_action_icon` |
| Switch, Slider, Progress | `box_switch`, `box_slider`, `box_progress` |
| NetworkRow, DecisionActions | `box_network`, `box_decisions` |
| VolumeControl | `box_volume_create`, `box_volume_set` |
| NotificationOrb, VoiceBar, WaitingPill, PageDots, ChatBubble | `box_orb`, `box_orb_ex`, `box_orb_set_phase`, `box_voice_bar`, `box_voice_bar_set_playing`, `box_voice_bar_set_levels`, `box_voice_bar_set_phase`, `box_waiting_pill`, `box_waiting_pill_set_phase`, `box_page_dots`, `box_chat_bubble`, `box_activity` |

LVGL удаляет дочерние объекты вместе с родителем. Храните контекст громкости и данные обработчиков до удаления карточки. Передавайте состояние через API LVGL, включая `LV_STATE_DISABLED`. При смене содержимого составного блока можно пересоздать его в том же родителе. Ползунок принимает индекс шага. Оставьте место для бегунка и области касания 44 px. При неизвестном максимуме прогресса передайте ноль, чтобы показать сегмент посередине.

## Браузер

Импортируйте компоненты и стили из `@nearic/ui-box`. Браузер получает растровые кадры LVGL из `box.mjs`. Row и Stack передают параметры Flex из C браузеру, чтобы макет мог включать изображения, прокрутку и произвольную разметку. Ввод, фокус, доступные имена и формы обслуживает DOM. При строгой CSP разрешите WebAssembly и изображения `data:`. Для веб-интерфейсов используйте `@nearic/ui-core`.

Статический HTML, режим принудительных цветов и резервное отображение работают через React. Кадр одного компонента ограничен 1024 × 512. Для сложной разметки собирайте композицию из отдельных подписей и значков. Встроенные шрифты покрывают латиницу, кириллицу и часть знаков препинания. Для других алфавитов расширьте набор. Чёткость проверяйте при целочисленном масштабе. Физический дисплей может отличаться глубиной цвета.

Сборка генерирует шрифты из подмножеств DejaVu Sans и DejaVu Sans Bold в `native/web` по размерам профиля. Маски значков строятся по тем же контурам, что SVG для Web. Команда `npm run verify` запускает в том числе тест C из поставляемых исходников. Интерактивные состояния проверяет `npm run test:browser --workspace @nearic/box-storybook`.
