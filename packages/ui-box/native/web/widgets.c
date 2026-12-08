#include "preview.h"
#include <string.h>

static const lv_font_t *font_for(const char *role)
{
    if (!strcmp(role, "heading")) return &box_font_heading;
    if (!strcmp(role, "title")) return &box_font_title;
    if (!strcmp(role, "label")) return &box_font_label;
    if (!strcmp(role, "control")) return &box_font_control;
    return &box_font_body;
}

static box_variant_t variant(const char *name)
{
    if (!strcmp(name, "quiet")) return BOX_QUIET;
    if (!strcmp(name, "secondary")) return BOX_SECONDARY;
    if (!strcmp(name, "destructive")) return BOX_DESTRUCTIVE;
    return BOX_PRIMARY;
}

static uint32_t action_tone_color(const char *tone)
{
    if (!strcmp(tone, "sound")) return BOX_COLORS_SOUND;
    if (!strcmp(tone, "muted")) return BOX_COLORS_MUTED;
    return BOX_COLORS_ACCENT;
}

// Report intrinsic text metrics so the host can reserve enough space for
// wrapped LVGL glyphs even when the browser uses a different fallback font.
EMSCRIPTEN_KEEPALIVE
int measure(const char *role, const char *text, int width)
{
    if (!begin_frame(1, 1)) return 0;
    const lv_font_t *font = font_for(role);
    lv_point_t size;
    lv_text_get_size(&size, text, font, font == &box_font_title ? BOX_TITLE_SPACING : 0, 0, width > 0 ? width : LV_COORD_MAX, LV_TEXT_FLAG_NONE);
    return width > 0 ? size.y : size.x;
}

// Measure the complete native row, including the dot and its gap. Browser
// font metrics can be narrower than the glyphs in the embedded font.
EMSCRIPTEN_KEEPALIVE
int status_width(const char *text)
{
    lv_obj_t *root = begin_frame(1, 1);
    lv_obj_t *status = box_status(root, text, &box_font_label, BOX_COLORS_MUTED);
    lv_obj_update_layout(status);
    return lv_obj_get_width(status);
}

EMSCRIPTEN_KEEPALIVE
int waiting_pill_width(const char *label, const char *working_label)
{
    lv_obj_t *root = begin_frame(320, 64);
    if (!root) return 0;
    lv_obj_t *pill = box_waiting_pill(root, label, working_label && *working_label ? working_label : NULL,
                                      &box_font_control, &box_font_label);
    if (!pill) return 0;
    lv_obj_update_layout(pill);
    return lv_obj_get_width(pill);
}

EMSCRIPTEN_KEEPALIVE
int chat_bubble_measure(const char *text, const char *action_label, const char *action_icon, int want_height)
{
    lv_obj_t *root = begin_frame(320, 240);
    if (!root) return 0;
    lv_obj_t *bubble = box_chat_bubble(root, text, BOX_BUBBLE_INCOMING, false,
                                       action_label && *action_label ? action_label : NULL,
                                       action_icon && *action_icon ? action_icon : NULL,
                                       BOX_COLORS_ACCENT, &box_font_body, &box_font_label);
    if (!bubble) return 0;
    lv_obj_update_layout(bubble);
    return want_height ? lv_obj_get_height(bubble) : lv_obj_get_width(bubble);
}

static int secondary_width;

EMSCRIPTEN_KEEPALIVE
int decision_width(void) { return secondary_width; }

// Mixed mockup children can include arbitrary images and HTML. Mirror the
// LVGL container defaults in browser flex layout, allowing screen overrides.
EMSCRIPTEN_KEEPALIVE
int layout(int row, int property)
{
    lv_obj_t *root = begin_frame(1, 1);
    lv_obj_t *obj = row ? box_row(root) : box_stack(root);
    lv_flex_flow_t flow = lv_obj_get_style_flex_flow(obj, 0);
    switch (property) {
        case 0: return lv_obj_get_style_pad_row(obj, 0);
        case 1: return flow == LV_FLEX_FLOW_COLUMN;
        case 2: return flow == LV_FLEX_FLOW_ROW_WRAP;
        default: return lv_obj_get_style_flex_cross_place(obj, 0) == LV_FLEX_ALIGN_CENTER;
    }
}

static void fit_button(lv_obj_t *button)
{
    lv_obj_t *label = lv_obj_get_child(button, 0);
    lv_obj_set_width(label, lv_pct(100));
    lv_obj_set_style_text_align(label, LV_TEXT_ALIGN_CENTER, 0);
}

EMSCRIPTEN_KEEPALIVE
uint32_t *widget(const char *kind, int w, int h, const char *text, const char *extra,
                 const char *style, const char *other, int color, int value, int maximum, int flags)
{
    lv_obj_t *root = begin_frame(w, h);
    if (!root) return NULL;
    lv_obj_t *obj = NULL;
    if (!strcmp(kind, "Text")) {
        obj = !strcmp(style, "title") ? box_title(root, text, &box_font_title, color)
                                      : box_text(root, text, font_for(style), color);
        lv_obj_set_width(obj, w);
        lv_obj_set_style_text_align(obj, (flags & 2) ? LV_TEXT_ALIGN_RIGHT :
                                   (flags & 4) ? LV_TEXT_ALIGN_CENTER : LV_TEXT_ALIGN_LEFT, 0);
    } else if (!strcmp(kind, "Icon")) {
        obj = box_icon(root, extra, value, color);
    } else if (!strcmp(kind, "StatusIndicator")) {
        obj = box_status(root, text, &box_font_label, color);
    } else if (!strcmp(kind, "IconButton")) {
        obj = box_icon_button(root, extra, variant(style));
    } else if (!strcmp(kind, "Button") || !strcmp(kind, "Link")) {
        bool link = !strcmp(kind, "Link");
        obj = link ? box_link(root, text, &box_font_control)
                   : box_button(root, text, &box_font_control, variant(style));
        lv_obj_set_size(obj, w, h);
        if (*extra) {
            if (!box_action_icon(obj, extra, flags & 1, color)) return NULL;
        } else fit_button(obj);
    } else if (!strcmp(kind, "Switch")) {
        obj = box_switch(root, value);
    } else if (!strcmp(kind, "Slider")) {
        obj = box_slider(root, maximum, value);
        if (obj) lv_obj_set_width(obj, LV_MAX(1, w - BOX_SIZE_THUMB));
    } else if (!strcmp(kind, "Progress")) {
        obj = box_progress(root, maximum, value);
    } else if (!strcmp(kind, "NetworkRow")) {
        obj = box_network(root, text, value, &box_font_body, &box_font_label);
        lv_obj_set_height(obj, h);
    } else if (!strcmp(kind, "DecisionActions")) {
        box_decisions_t pair = box_decisions(root, &box_font_control, text, extra, variant(style), variant(other));
        obj = pair.row;
        lv_obj_update_layout(obj);
        secondary_width = lv_obj_get_width(pair.secondary);
        if (flags & 8) {
            lv_obj_add_state(pair.secondary, LV_STATE_DISABLED);
            lv_obj_add_state(pair.primary, LV_STATE_DISABLED);
        }
    } else if (!strcmp(kind, "Card")) {
        obj = box_card(root);
        lv_obj_set_height(obj, h);
    } else if (!strcmp(kind, "NotificationOrb")) {
        obj = box_orb(root, extra, value, &box_font_label);
        if (obj && (flags & 8)) lv_obj_add_state(obj, LV_STATE_DISABLED);
    } else if (!strcmp(kind, "VoiceBar")) {
        box_voice_bar_t vb = box_voice_bar(root);
        obj = vb.row;
        lv_obj_set_size(obj, w, h);
        if (flags & 8) {
            lv_obj_add_state(vb.open, LV_STATE_DISABLED);
            lv_obj_add_state(vb.stop, LV_STATE_DISABLED);
        }
    } else if (!strcmp(kind, "WaitingPill")) {
        obj = box_waiting_pill(root, text, *extra ? extra : NULL, &box_font_control, &box_font_label);
        if (obj && (flags & 8)) lv_obj_add_state(obj, LV_STATE_DISABLED);
    } else if (!strcmp(kind, "PageDots")) {
        obj = box_page_dots(root, maximum, value, color);
    } else if (!strcmp(kind, "ChatBubble")) {
        box_bubble_dir_t dir = !strcmp(style, "outgoing") ? BOX_BUBBLE_OUTGOING : BOX_BUBBLE_INCOMING;
        obj = box_chat_bubble(root, text, dir, (flags & 1) != 0,
                              *extra ? extra : NULL, *other ? other : NULL,
                              action_tone_color(value == 1 ? "sound" : value == 2 ? "muted" : "accent"),
                              &box_font_body, &box_font_label);
        if (obj) {
            lv_obj_set_width(obj, w);
            if (flags & 8) lv_obj_add_state(obj, LV_STATE_DISABLED);
        }
    }
    if (!obj) return NULL;
    lv_obj_center(obj);
    return end_frame();
}
