#pragma once
#include "lvgl.h"
#include "box_tokens.h"

// LVGL owns the objects. Attach application callbacks to the returned controls.
// Fonts belong to the caller and must cover the displayed text.
typedef enum { BOX_SMALL, BOX_REGULAR, BOX_LARGE } box_icon_size_t;
typedef enum { BOX_PRIMARY, BOX_SECONDARY, BOX_QUIET, BOX_DESTRUCTIVE } box_variant_t;
typedef enum { BOX_BUBBLE_INCOMING, BOX_BUBBLE_OUTGOING } box_bubble_dir_t;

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

// Circular 36 px notification orb inside a 44 px touch target with counter badge (up to 99+).
lv_obj_t *box_orb(lv_obj_t *parent, const char *icon_name, int32_t count, const lv_font_t *badge_font);

#define BOX_VOICE_BARS 9
typedef struct {
    lv_obj_t *row;
    lv_obj_t *open;
    lv_obj_t *stop;
    lv_obj_t *bars[BOX_VOICE_BARS];
} box_voice_bar_t;
box_voice_bar_t box_voice_bar(lv_obj_t *parent);
void box_voice_bar_set_levels(const box_voice_bar_t *bar, const uint8_t levels[BOX_VOICE_BARS]);

// Dark neutral capsule for active-session waiting state, with optional running-work prefix.
lv_obj_t *box_waiting_pill(lv_obj_t *parent, const char *label, const char *working_label,
                           const lv_font_t *control_font, const lv_font_t *label_font);

// Horizontal page indicator dots with optional accent highlight for pending items.
lv_obj_t *box_page_dots(lv_obj_t *parent, int32_t count, int32_t active, int32_t accent_index);

// Conversation message bubble with optional action/status footer.
lv_obj_t *box_chat_bubble(lv_obj_t *parent, const char *text, box_bubble_dir_t dir,
                          bool clickable, const char *action_label, const char *action_icon,
                          uint32_t action_color, const lv_font_t *body_font, const lv_font_t *label_font);

// Calm single-line activity indicator (three mint dots + muted caption).
lv_obj_t *box_activity(lv_obj_t *parent, const char *text, const lv_font_t *font, bool running);
