#include "preview.h"
#include "volume.h"

static box_volume_t view;
static lv_display_t *display;
static uint32_t pixels[1024 * 512];
static int requested;

static void flush(lv_display_t *screen, const lv_area_t *area, uint8_t *data)
{
    (void)area;
    (void)data;
    lv_display_flush_ready(screen);
}

// One scratch display for the whole page. The caller copies each frame before
// the next synchronous call. Never retain pointers to the previous tree.
lv_obj_t *begin_frame(int width, int height)
{
    if (width < 1 || height < 1 || width > 1024 || height > 512) return NULL;
    if (!display) {
        lv_init();
        display = lv_display_create(width, height);
        lv_display_set_color_format(display, LV_COLOR_FORMAT_ARGB8888);
        lv_display_set_flush_cb(display, flush);
        lv_obj_remove_style_all(lv_screen_active());
        lv_obj_remove_flag(lv_screen_active(), LV_OBJ_FLAG_SCROLLABLE);
    }
    lv_obj_clean(lv_screen_active());
    lv_display_set_resolution(display, width, height);
    lv_display_set_buffers(display, pixels, NULL, sizeof pixels, LV_DISPLAY_RENDER_MODE_FULL);
    return lv_screen_active();
}

uint32_t *end_frame(void)
{
    lv_obj_invalidate(lv_screen_active());
    lv_refr_now(display);
    return pixels;
}

static void adjust(int delta, void *user)
{
    (void)user;
    requested = delta;
}

static bool volume(int width, int level, int step, int disabled)
{
    lv_obj_t *screen = begin_frame(width, 94);
    if (!screen) return false;
    box_volume_create(&view, screen, &box_font_heading, adjust, NULL);
    lv_obj_set_width(view.card, width);
    box_volume_set(&view, level, step, disabled);
    return true;
}

EMSCRIPTEN_KEEPALIVE
uint32_t *render(int width, const char *caption, int level, int step, int disabled)
{
    if (!volume(width, level, step, disabled)) return NULL;
    lv_label_set_text(view.caption, caption);
    return end_frame();
}

EMSCRIPTEN_KEEPALIVE
int change(int level, int step, int disabled, int direction)
{
    volume(296, level, step, disabled);
    requested = 0;
    lv_obj_send_event(direction > 0 ? view.up : view.down, LV_EVENT_CLICKED, NULL);
    return requested;
}
