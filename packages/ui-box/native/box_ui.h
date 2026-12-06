#pragma once
#include "lvgl.h"
#include "box_tokens.h"

// LVGL owns the objects. Attach application callbacks to the returned controls.
// Fonts belong to the caller and must cover the displayed text.
typedef enum { BOX_SMALL, BOX_REGULAR, BOX_LARGE } box_icon_size_t;
typedef enum { BOX_PRIMARY, BOX_SECONDARY, BOX_QUIET, BOX_DESTRUCTIVE } box_variant_t;

lv_obj_t *box_row(lv_obj_t *parent);
lv_obj_t *box_stack(lv_obj_t *parent);
lv_obj_t *box_card(lv_obj_t *parent);
lv_obj_t *box_text(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color);
#define BOX_TITLE_SPACING (-1)
lv_obj_t *box_title(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color);
lv_obj_t *box_icon(lv_obj_t *parent, const char *name, box_icon_size_t size, uint32_t color);
lv_obj_t *box_button(lv_obj_t *parent, const char *text, const lv_font_t *font, box_variant_t variant);
// Add one leading or trailing icon to a text button or link.
bool box_action_icon(lv_obj_t *action, const char *name, bool leading, uint32_t color);
lv_obj_t *box_icon_button(lv_obj_t *parent, const char *name, box_variant_t variant);
lv_obj_t *box_link(lv_obj_t *parent, const char *text, const lv_font_t *font);
lv_obj_t *box_status(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color);
lv_obj_t *box_switch(lv_obj_t *parent, bool checked);
// The slider stores the index of a step. Map it to the application range with
// min + index * step. This also supports fractional steps without rounding.
lv_obj_t *box_slider(lv_obj_t *parent, int32_t steps, int32_t index);
lv_obj_t *box_progress(lv_obj_t *parent, int32_t maximum, int32_t value);
lv_obj_t *box_network(lv_obj_t *parent, const char *ssid, bool online,
                      const lv_font_t *body, const lv_font_t *caption);
typedef struct {
    lv_obj_t *row;
    lv_obj_t *secondary;
    lv_obj_t *primary;
} box_decisions_t;
box_decisions_t box_decisions(lv_obj_t *parent, const lv_font_t *font,
                              const char *secondary, const char *primary,
                              box_variant_t secondary_variant, box_variant_t primary_variant);
