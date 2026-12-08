// Exercise the distributed C sources without React or browser input.
#include "box_ui.h"
#include "volume.h"
#include <stdio.h>
#include <string.h>

#define CHECK(expr) do { if (!(expr)) { fprintf(stderr, "Failed: %s\n", #expr); return 1; } } while (0)

static void count(lv_event_t *event)
{
    int *calls = lv_event_get_user_data(event);
    (*calls)++;
}

static void adjust(int delta, void *user)
{
    *(int *)user += delta;
}

int main(void)
{
    lv_init();
    lv_display_create(320, 240);
    const lv_font_t *font = LV_FONT_DEFAULT;
    lv_obj_t *screen = lv_screen_active();
    for (int pass = 0; pass < 32; pass++) {
        lv_obj_t *stack = box_stack(screen);
        lv_obj_set_width(stack, 296);
        lv_obj_t *network = box_network(stack, "Home", pass % 2, font, font);
        lv_obj_t *ssid = lv_obj_get_child(network, 2);
        CHECK(!strcmp(lv_label_get_text(ssid), pass % 2 ? "Home" : "Вне сети"));
        CHECK(!box_icon(stack, "missing", BOX_SMALL, 0));
        CHECK(box_icon(stack, "wifi", BOX_REGULAR, BOX_COLORS_NETWORK));
        CHECK(box_icon(stack, "question", BOX_LARGE, BOX_COLORS_ACCENT));
        CHECK(box_icon(stack, "stop", BOX_SMALL, BOX_COLORS_TEXT_SECONDARY));
        CHECK(box_icon_button_sized(stack, "question", BOX_LARGE, BOX_TINTED) != NULL);

        int yes = 0, no = 0;
        box_decisions_t pair = box_decisions(stack, font, "Later", "Start", BOX_SECONDARY, BOX_PRIMARY);
        lv_obj_add_event_cb(pair.primary, count, LV_EVENT_CLICKED, &yes);
        lv_obj_add_event_cb(pair.secondary, count, LV_EVENT_CLICKED, &no);
        lv_obj_update_layout(stack);
        CHECK(lv_obj_get_width(pair.primary) > lv_obj_get_width(pair.secondary));
        CHECK(lv_obj_get_height(pair.primary) >= 44 && lv_obj_get_width(pair.secondary) >= 44);
        lv_obj_send_event(pair.primary, LV_EVENT_CLICKED, NULL);
        CHECK(yes == 1 && no == 0);
        lv_obj_send_event(pair.secondary, LV_EVENT_CLICKED, NULL);
        CHECK(yes == 1 && no == 1);

        lv_obj_t *toggle = box_switch(stack, true);
        CHECK(lv_obj_has_state(toggle, LV_STATE_CHECKED));
        CHECK(!box_slider(stack, 0, 0));
        lv_obj_t *slider = box_slider(stack, 5, 9);
        CHECK(lv_slider_get_value(slider) == 5);
        lv_obj_add_event_cb(slider, count, LV_EVENT_VALUE_CHANGED, &yes);
        lv_slider_set_value(slider, 2, LV_ANIM_OFF);
        CHECK(lv_slider_get_value(slider) == 2 && yes == 1);
        CHECK(lv_bar_get_value(box_progress(stack, 100, -1)) == 0);
        lv_obj_t *unknown = box_progress(stack, 0, 0);
        CHECK(lv_bar_get_start_value(unknown) < lv_bar_get_value(unknown));
        CHECK(box_status(stack, "Online", font, BOX_COLORS_SUCCESS));
        CHECK(box_link(stack, "Details", font));

        // Shared atoms: Badge and ActivityDots
        CHECK(box_badge(stack, 0, 99, BOX_BADGE_ACCENT, false, false, font) == NULL);
        lv_obj_t *badge_zero = box_badge(stack, 0, 99, BOX_BADGE_NEUTRAL, false, true, font);
        CHECK(badge_zero && !strcmp(lv_label_get_text(lv_obj_get_child(badge_zero, 0)), "0"));
        lv_obj_t *badge_out = box_badge(stack, 128, 99, BOX_BADGE_ERROR, true, false, font);
        CHECK(badge_out != NULL);
        lv_obj_t *badge_inner = lv_obj_get_child(badge_out, 0);
        CHECK(badge_inner && !strcmp(lv_label_get_text(lv_obj_get_child(badge_inner, 0)), "99+"));

        lv_obj_t *adots = box_activity_dots(stack, false, BOX_COLORS_ACCENT);
        CHECK(adots && lv_obj_get_child_count(adots) == 3);
        box_activity_dots_set_phase(adots, 0);
        lv_opa_t dot0_a = lv_obj_get_style_bg_opa(lv_obj_get_child(adots, 0), 0);
        box_activity_dots_set_phase(adots, 450);
        lv_opa_t dot0_b = lv_obj_get_style_bg_opa(lv_obj_get_child(adots, 0), 0);
        CHECK(dot0_a != dot0_b);

        box_volume_t volume;
        int delta = 0;
        box_volume_create(&volume, stack, font, adjust, &delta);
        box_volume_set(&volume, 0, 5, false);
        lv_obj_send_event(volume.down, LV_EVENT_CLICKED, NULL);
        lv_obj_send_event(volume.up, LV_EVENT_CLICKED, NULL);
        CHECK(delta == 5);

        // Agent-home C/LVGL blocks composed from shared atoms + phase animations
        CHECK(!box_orb(stack, "missing", 1, font));
        lv_obj_t *orb = box_orb_ex(stack, "question", BOX_LARGE, 128, true, font);
        CHECK(orb != NULL);
        lv_obj_t *ring = lv_obj_get_child(orb, 0);
        lv_obj_t *badge = lv_obj_get_child(orb, 2);
        CHECK(ring && badge);
        CHECK(!strcmp(lv_label_get_text(lv_obj_get_child(lv_obj_get_child(badge, 0), 0)), "99+"));
        box_orb_set_phase(orb, 500);
        int32_t ring_w_pulse = lv_obj_get_style_width(ring, 0);
        lv_opa_t ring_opa_pulse = lv_obj_get_style_border_opa(ring, 0);
        box_orb_set_phase(orb, 2000);
        lv_opa_t ring_opa_rest = lv_obj_get_style_border_opa(ring, 0);
        CHECK(ring_w_pulse > BOX_SIZE_CONTROL && ring_opa_pulse > 0 && ring_opa_rest == LV_OPA_TRANSP);
        int orb_clicks = 0;
        lv_obj_add_event_cb(orb, count, LV_EVENT_CLICKED, &orb_clicks);
        lv_obj_send_event(orb, LV_EVENT_CLICKED, NULL);
        CHECK(orb_clicks == 1);

        box_voice_bar_t vb = box_voice_bar(stack);
        CHECK(vb.row && vb.open && vb.stop && vb.bars[0] && vb.bars[BOX_VOICE_BARS - 1]);
        box_voice_bar_set_phase(&vb, 0);
        int32_t bar3_a = lv_obj_get_style_height(vb.bars[3], 0);
        box_voice_bar_set_phase(&vb, 330);
        int32_t bar3_b = lv_obj_get_style_height(vb.bars[3], 0);
        CHECK(bar3_a != bar3_b);
        uint8_t levels[BOX_VOICE_BARS] = {2, 10, 16, 20, 30, 20, 16, 10, 2};
        box_voice_bar_set_levels(&vb, levels);
        lv_obj_update_layout(stack);
        CHECK(lv_obj_get_height(vb.bars[0]) == 4 && lv_obj_get_height(vb.bars[4]) == 24);
        CHECK(lv_obj_get_width(vb.stop) >= 44 && lv_obj_get_height(vb.stop) >= 44);
        int voice_stop = 0;
        lv_obj_add_event_cb(vb.stop, count, LV_EVENT_CLICKED, &voice_stop);
        lv_obj_send_event(vb.stop, LV_EVENT_CLICKED, NULL);
        CHECK(voice_stop == 1);

        lv_obj_t *pill_work = box_waiting_pill(stack, "Waiting", "Working", font, font);
        lv_obj_t *pill_idle = box_waiting_pill(stack, "Waiting", NULL, font, font);
        CHECK(pill_work && pill_idle);
        box_waiting_pill_set_phase(pill_work, 400);
        box_waiting_pill_set_phase(pill_idle, 1200);
        lv_obj_update_layout(stack);
        CHECK(lv_obj_get_height(pill_work) >= 44 && lv_obj_get_width(pill_work) > lv_obj_get_width(pill_idle));

        CHECK(!box_page_dots(stack, 0, 0, -1));
        lv_obj_t *dots = box_page_dots(stack, 3, 1, 2);
        CHECK(dots && lv_obj_get_child_count(dots) == 3);
        lv_obj_update_layout(stack);
        CHECK(lv_obj_get_height(dots) >= 44);
        CHECK(lv_obj_get_width(lv_obj_get_child(dots, 1)) > lv_obj_get_width(lv_obj_get_child(dots, 0)));

        lv_obj_t *in_b = box_chat_bubble(stack, "Run tests?", BOX_BUBBLE_INCOMING, true, "Reply", "next", BOX_COLORS_ACCENT, font, font);
        lv_obj_t *out_b = box_chat_bubble(stack, "Checked.", BOX_BUBBLE_OUTGOING, false, NULL, NULL, 0, font, font);
        CHECK(in_b && out_b);
        CHECK(box_activity(stack, "Checking build", font, true) != NULL);

        lv_obj_delete(stack);
    }
    puts("BOX native component checks passed");
    return 0;
}
