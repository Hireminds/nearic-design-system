#include "box_ui.h"
#include <string.h>
#include "box_icons.inc"

static void fill(lv_obj_t *obj, uint32_t color, lv_style_selector_t part)
{
    lv_obj_set_style_bg_color(obj, lv_color_hex(color), part);
    lv_obj_set_style_bg_opa(obj, LV_OPA_COVER, part);
}

static lv_obj_t *container(lv_obj_t *parent)
{
    lv_obj_t *obj = lv_obj_create(parent);
    lv_obj_remove_style_all(obj);
    lv_obj_remove_flag(obj, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);
    lv_obj_set_size(obj, LV_SIZE_CONTENT, LV_SIZE_CONTENT);
    lv_obj_set_style_pad_gap(obj, BOX_SPACE_GAP, 0);
    return obj;
}

lv_obj_t *box_row(lv_obj_t *parent)
{
    lv_obj_t *row = container(parent);
    lv_obj_set_flex_flow(row, LV_FLEX_FLOW_ROW_WRAP);
    lv_obj_set_flex_align(row, LV_FLEX_ALIGN_START, LV_FLEX_ALIGN_CENTER, LV_FLEX_ALIGN_CENTER);
    return row;
}

lv_obj_t *box_stack(lv_obj_t *parent)
{
    lv_obj_t *stack = container(parent);
    lv_obj_set_flex_flow(stack, LV_FLEX_FLOW_COLUMN);
    return stack;
}

lv_obj_t *box_card(lv_obj_t *parent)
{
    lv_obj_t *card = box_stack(parent);
    lv_obj_set_width(card, lv_pct(100));
    fill(card, BOX_COLORS_SURFACE, 0);
    lv_obj_set_style_radius(card, BOX_RADIUS_PANEL, 0);
    lv_obj_set_style_pad_hor(card, BOX_SPACE_INSET, 0);
    lv_obj_set_style_pad_ver(card, BOX_SPACE_INLINE, 0);
    return card;
}

lv_obj_t *box_text(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color)
{
    lv_obj_t *label = lv_label_create(parent);
    lv_obj_set_style_text_font(label, font, 0);
    lv_obj_set_style_text_color(label, lv_color_hex(color), 0);
    lv_label_set_text(label, text);
    return label;
}

lv_obj_t *box_title(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color)
{
    lv_obj_t *label = box_text(parent, text, font, color);
    lv_obj_set_style_text_letter_space(label, BOX_TITLE_SPACING, 0);
    return label;
}

lv_obj_t *box_icon(lv_obj_t *parent, const char *name, box_icon_size_t size, uint32_t color)
{
    if (!name || (unsigned)size > BOX_LARGE) return NULL;
    for (size_t i = 0; i < sizeof icons / sizeof icons[0]; i++) {
        if (strcmp(name, icons[i].name) != 0) continue;
        lv_obj_t *image = lv_image_create(parent);
        lv_image_set_src(image, &icons[i].sizes[size]);
        lv_obj_set_style_image_recolor(image, lv_color_hex(color), 0);
        lv_obj_set_style_image_recolor_opa(image, LV_OPA_COVER, 0);
        lv_obj_remove_flag(image, LV_OBJ_FLAG_CLICKABLE);
        return image;
    }
    return NULL;
}

static void interactive(lv_obj_t *obj)
{
    lv_obj_set_style_opa(obj, BOX_OPACITY_DISABLED, LV_STATE_DISABLED);
    lv_obj_set_style_outline_color(obj, lv_color_hex(BOX_COLORS_FOCUS), LV_STATE_FOCUS_KEY);
    lv_obj_set_style_outline_width(obj, BOX_SIZE_FOCUS, LV_STATE_FOCUS_KEY);
    lv_obj_set_style_opa(obj, LV_OPA_80, LV_STATE_PRESSED);
}

static uint32_t foreground(box_variant_t variant)
{
    switch (variant) {
        case BOX_PRIMARY: return BOX_COLORS_ON_ACCENT;
        case BOX_DESTRUCTIVE: return BOX_COLORS_ON_DESTRUCTIVE;
        case BOX_SECONDARY: return BOX_COLORS_ON_ACTION;
        default: return BOX_COLORS_MUTED;
    }
}

static void surface(lv_obj_t *obj, box_variant_t variant, uint32_t secondary)
{
    switch (variant) {
        case BOX_PRIMARY: fill(obj, BOX_COLORS_ACCENT, 0); break;
        case BOX_SECONDARY: fill(obj, secondary, 0); break;
        case BOX_DESTRUCTIVE: fill(obj, BOX_COLORS_DESTRUCTIVE, 0); break;
        case BOX_QUIET: break;
    }
}

static lv_obj_t *control(lv_obj_t *parent)
{
    lv_obj_t *obj = lv_button_create(parent);
    lv_obj_remove_style_all(obj);
    lv_obj_set_size(obj, LV_SIZE_CONTENT, BOX_SIZE_TOUCH);
    lv_obj_set_style_min_width(obj, BOX_SIZE_TOUCH, 0);
    lv_obj_set_style_radius(obj, BOX_RADIUS_CONTROL, 0);
    interactive(obj);
    return obj;
}

lv_obj_t *box_button(lv_obj_t *parent, const char *text, const lv_font_t *font, box_variant_t variant)
{
    lv_obj_t *button = control(parent);
    surface(button, variant, BOX_COLORS_ACTION);
    lv_obj_set_style_pad_hor(button, BOX_SPACE_INSET, 0);
    lv_obj_center(box_text(button, text, font, foreground(variant)));
    return button;
}

bool box_action_icon(lv_obj_t *action, const char *name, bool leading, uint32_t color)
{
    lv_obj_t *label = lv_obj_get_child(action, 0);
    lv_obj_t *icon = box_icon(action, name, BOX_SMALL, color);
    if (!icon) return false;
    lv_obj_set_style_text_color(label, lv_color_hex(color), 0);
    lv_obj_set_style_text_decor(label, LV_TEXT_DECOR_NONE, 0);
    if (leading) lv_obj_move_to_index(icon, 0);
    lv_obj_set_flex_flow(action, LV_FLEX_FLOW_ROW);
    lv_obj_set_style_pad_gap(action, BOX_SPACE_GAP, 0);
    lv_obj_set_flex_align(action, LV_FLEX_ALIGN_CENTER, LV_FLEX_ALIGN_CENTER, LV_FLEX_ALIGN_CENTER);
    return true;
}

lv_obj_t *box_icon_button(lv_obj_t *parent, const char *name, box_variant_t variant)
{
    lv_obj_t *button = control(parent);
    lv_obj_set_size(button, BOX_SIZE_TOUCH, BOX_SIZE_TOUCH);
    lv_obj_t *face = container(button);
    lv_obj_set_size(face, BOX_SIZE_CONTROL, BOX_SIZE_CONTROL);
    lv_obj_set_style_radius(face, LV_RADIUS_CIRCLE, 0);
    surface(face, variant, BOX_COLORS_CONTROL);
    lv_obj_center(face);
    lv_obj_t *icon = box_icon(face, name, BOX_LARGE, foreground(variant));
    if (!icon) {
        lv_obj_delete(button);
        return NULL;
    }
    lv_obj_center(icon);
    return button;
}

lv_obj_t *box_link(lv_obj_t *parent, const char *text, const lv_font_t *font)
{
    lv_obj_t *button = control(parent);
    lv_obj_t *label = box_text(button, text, font, BOX_COLORS_INFO);
    lv_obj_set_style_text_decor(label, LV_TEXT_DECOR_UNDERLINE, 0);
    lv_obj_center(label);
    return button;
}

lv_obj_t *box_status(lv_obj_t *parent, const char *text, const lv_font_t *font, uint32_t color)
{
    lv_obj_t *row = box_row(parent);
    lv_obj_t *dot = container(row);
    lv_obj_set_size(dot, BOX_SIZE_INDICATOR, BOX_SIZE_INDICATOR);
    lv_obj_set_style_radius(dot, LV_RADIUS_CIRCLE, 0);
    if (color == BOX_COLORS_MUTED) {
        lv_obj_set_style_border_width(dot, 1, 0);
        lv_obj_set_style_border_color(dot, lv_color_hex(color), 0);
    } else {
        fill(dot, color, 0);
    }
    box_text(row, text, font, color);
    return row;
}

lv_obj_t *box_switch(lv_obj_t *parent, bool checked)
{
    lv_obj_t *toggle = lv_switch_create(parent);
    lv_obj_remove_style_all(toggle);
    lv_obj_set_size(toggle, BOX_SIZE_SWITCH_TRACK_WIDTH, BOX_SIZE_THUMB + 2 * BOX_SIZE_SWITCH_PAD);
    lv_obj_set_ext_click_area(toggle, BOX_SIZE_TOUCH / 2 - BOX_SIZE_THUMB / 2 - BOX_SIZE_SWITCH_PAD);
    fill(toggle, BOX_COLORS_TRACK, 0);
    fill(toggle, BOX_COLORS_ACCENT, LV_PART_INDICATOR | LV_STATE_CHECKED);
    fill(toggle, BOX_COLORS_TEXT, LV_PART_KNOB);
    fill(toggle, BOX_COLORS_ON_ACCENT, LV_PART_KNOB | LV_STATE_CHECKED);
    lv_obj_set_style_radius(toggle, BOX_RADIUS_SWITCH_TRACK, 0);
    lv_obj_set_style_radius(toggle, BOX_RADIUS_SWITCH_TRACK, LV_PART_INDICATOR);
    lv_obj_set_style_radius(toggle, LV_RADIUS_CIRCLE, LV_PART_KNOB);
    lv_obj_set_style_pad_all(toggle, -BOX_SIZE_SWITCH_PAD, LV_PART_KNOB);
    lv_obj_set_state(toggle, LV_STATE_CHECKED, checked);
    interactive(toggle);
    return toggle;
}

static void track(lv_obj_t *bar)
{
    lv_obj_remove_style_all(bar);
    lv_obj_set_size(bar, lv_pct(100), BOX_SIZE_TRACK);
    fill(bar, BOX_COLORS_TRACK, LV_PART_MAIN);
    fill(bar, BOX_COLORS_ACCENT, LV_PART_INDICATOR);
    lv_obj_set_style_radius(bar, BOX_RADIUS_TRACK, LV_PART_MAIN);
    lv_obj_set_style_radius(bar, BOX_RADIUS_TRACK, LV_PART_INDICATOR);
}

lv_obj_t *box_slider(lv_obj_t *parent, int32_t steps, int32_t index)
{
    if (steps < 1) return NULL;
    lv_obj_t *slider = lv_slider_create(parent);
    track(slider);
    fill(slider, BOX_COLORS_TEXT, LV_PART_KNOB);
    lv_obj_set_style_radius(slider, LV_RADIUS_CIRCLE, LV_PART_KNOB);
    lv_obj_set_style_pad_all(slider, (BOX_SIZE_THUMB - BOX_SIZE_TRACK) / 2, LV_PART_KNOB);
    lv_obj_set_ext_click_area(slider, (BOX_SIZE_TOUCH - BOX_SIZE_TRACK) / 2);
    lv_slider_set_range(slider, 0, steps);
    lv_slider_set_value(slider, index, LV_ANIM_OFF);
    interactive(slider);
    return slider;
}

lv_obj_t *box_progress(lv_obj_t *parent, int32_t maximum, int32_t value)
{
    lv_obj_t *bar = lv_bar_create(parent);
    track(bar);
    if (maximum > 0) {
        lv_bar_set_range(bar, 0, maximum);
        lv_bar_set_value(bar, value, LV_ANIM_OFF);
    } else {
        // A centred segment distinguishes unknown duration from zero.
        lv_bar_set_mode(bar, LV_BAR_MODE_RANGE);
        lv_bar_set_range(bar, 0, 3);
        lv_bar_set_value(bar, 2, LV_ANIM_OFF);
        lv_bar_set_start_value(bar, 1, LV_ANIM_OFF);
    }
    return bar;
}

lv_obj_t *box_network(lv_obj_t *parent, const char *ssid, bool online,
                      const lv_font_t *body, const lv_font_t *caption)
{
    lv_obj_t *card = box_card(parent);
    lv_obj_set_style_min_height(card, BOX_SIZE_TOUCH, 0);
    lv_obj_set_flex_flow(card, LV_FLEX_FLOW_ROW);
    lv_obj_set_flex_align(card, LV_FLEX_ALIGN_START, LV_FLEX_ALIGN_CENTER, LV_FLEX_ALIGN_CENTER);
    box_icon(card, "wifi", BOX_REGULAR, online ? BOX_COLORS_NETWORK : BOX_COLORS_MUTED);
    box_text(card, "Wi-Fi", body, BOX_COLORS_TEXT);
    lv_obj_t *value = box_text(card, online ? ssid : "Вне сети", caption, BOX_COLORS_MUTED);
    lv_obj_set_flex_grow(value, 1);
    lv_obj_set_height(value, lv_font_get_line_height(caption));
    lv_obj_set_style_text_align(value, LV_TEXT_ALIGN_RIGHT, 0);
    lv_label_set_long_mode(value, LV_LABEL_LONG_MODE_DOTS);
    return card;
}

box_decisions_t box_decisions(lv_obj_t *parent, const lv_font_t *font,
                              const char *secondary, const char *primary,
                              box_variant_t secondary_variant, box_variant_t primary_variant)
{
    box_decisions_t result = {.row = box_row(parent)};
    lv_obj_set_width(result.row, lv_pct(100));
    lv_obj_set_flex_flow(result.row, LV_FLEX_FLOW_ROW);
    result.secondary = box_button(result.row, secondary, font, secondary_variant);
    result.primary = box_button(result.row, primary, font, primary_variant);
    lv_obj_set_flex_grow(result.secondary, secondary_variant == BOX_PRIMARY ? 7 : 5);
    lv_obj_set_flex_grow(result.primary, primary_variant == BOX_PRIMARY ? 7 : 5);
    for (int i = 0; i < 2; ++i) {
        lv_obj_t *button = i ? result.primary : result.secondary;
        lv_obj_set_style_pad_hor(button, BOX_SPACE_COMPACT, 0);
        lv_obj_t *label = lv_obj_get_child(button, 0);
        lv_obj_set_width(label, lv_pct(100));
        lv_obj_set_style_text_align(label, LV_TEXT_ALIGN_CENTER, 0);
    }
    return result;
}
