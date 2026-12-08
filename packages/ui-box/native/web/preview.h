#pragma once
#include <emscripten.h>
#include "box_ui.h"

LV_FONT_DECLARE(box_font_badge)
LV_FONT_DECLARE(box_font_heading)
LV_FONT_DECLARE(box_font_title)
LV_FONT_DECLARE(box_font_body)
LV_FONT_DECLARE(box_font_label)
LV_FONT_DECLARE(box_font_control)

lv_obj_t *begin_frame(int width, int height);
uint32_t *end_frame(void);
