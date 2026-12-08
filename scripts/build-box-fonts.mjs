import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { type } = JSON.parse(readFileSync('packages/ui-box/dist/tokens.json'));
for (const role of ['badge', 'label', 'body', 'control', 'heading', 'title']) {
  const bold = !['label', 'body'].includes(role);
  execFileSync('node_modules/.bin/lv_font_conv', [
    '--size', String(parseInt(type[role], 10)), '--bpp', '4', '--format', 'lvgl',
    '--no-compress', '--lv-include', 'lvgl.h',
    '--font', 'packages/ui-box/native/web/DejaVuSans' + (bold ? '-Bold' : '') + '.ttf',
    '--range', '0x20-0x7e,0xa0-0xff,0x400-0x45f,0x2010-0x2026,0x2116,0x2190-0x2193',
    '--output', 'packages/ui-box/dist/native/box_font_' + role + '.c',
  ]);
}
