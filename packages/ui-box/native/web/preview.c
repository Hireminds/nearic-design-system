#include <emscripten.h>
#include "volume.h"
#include "box_tokens.h"

LV_FONT_DECLARE(nearic_setup_bold)
static box_volume_t view;
static lv_display_t *display;
static uint32_t pixels[1024 * 94];
static int requested;

static void flush(lv_display_t *screen, const lv_area_t *area, uint8_t *data)
{
    (void)area;
    (void)data;
    lv_display_flush_ready(screen);
}

static void adjust(int delta, void *user)
{
    (void)user;
    requested = delta;
}

// Each call supplies the complete controlled state. The browser copies the
// frame before another instance can use this offscreen display.
static void update(int level, int step, int disabled)
{
    if (!display) {
        lv_init();
        display = lv_display_create(296, 94);
        lv_display_set_flush_cb(display, flush);
        lv_display_set_buffers(display, pixels, NULL, sizeof pixels, LV_DISPLAY_RENDER_MODE_FULL);
        lv_obj_t *screen = lv_screen_active();
        lv_obj_set_style_bg_color(screen, lv_color_hex(BOX_COLORS_CANVAS), 0);
        box_volume_create(&view, screen, &nearic_setup_bold, adjust, NULL);
    }
    box_volume_set(&view, level, step, disabled);
}

EMSCRIPTEN_KEEPALIVE
uint32_t *render(int width, const char *caption, int level, int step, int disabled)
{
    if (width < 1 || width > 1024) return NULL;
    update(level, step, disabled);
    if (lv_display_get_horizontal_resolution(display) != width) {
        lv_display_set_resolution(display, width, 94);
        lv_display_set_buffers(display, pixels, NULL, sizeof pixels, LV_DISPLAY_RENDER_MODE_FULL);
    }
    lv_obj_set_width(view.card, width);
    lv_label_set_text(view.caption, caption);
    lv_refr_now(display);
    return pixels;
}

EMSCRIPTEN_KEEPALIVE
int change(int level, int step, int disabled, int direction)
{
    update(level, step, disabled);
    requested = 0;
    lv_obj_send_event(direction > 0 ? view.up : view.down, LV_EVENT_CLICKED, NULL);
    return requested;
}
