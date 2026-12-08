import { readFile, writeFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';

const paths = JSON.parse(await readFile('packages/ui-core/src/Icon/paths.json', 'utf8'));
const { size } = JSON.parse(await readFile('packages/ui-box/dist/tokens.json', 'utf8'));
const sizes = ['icon-small', 'icon', 'icon-large'].map(key => Number.parseInt(size[key], 10));
const stroke = Number.parseInt(size.stroke, 10);
const output = ['// Generated from the shared icon paths and BOX profile.'];
const descriptors = [];
for (const [name, path] of Object.entries(paths)) {
  const variants = [];
  for (const width of sizes) {
    const opticalStroke = +(stroke * (width <= 18 ? 1.08 : 1.1)).toFixed(2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 24 24">
      <path d="${path}" fill="none" stroke="white" stroke-width="${opticalStroke}" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    const pixels = new Resvg(svg, { shapeRendering: 2 }).render().pixels;
    const alpha = pixels.filter((_, index) => index % 4 === 3);
    if (alpha.length !== width * width || !alpha.some(Boolean)) throw new Error('Empty icon: ' + name);
    const id = 'mask_' + name + '_' + width;
    output.push('static const uint8_t ' + id + '[] = {');
    for (let row = 0; row < width; row++) {
      output.push('    ' + alpha.subarray(row * width, (row + 1) * width).join(', ') + ',');
    }
    output.push('};');
    variants.push(`{ .header = { .magic = LV_IMAGE_HEADER_MAGIC, .cf = LV_COLOR_FORMAT_A8,
        .w = ${width}, .h = ${width}, .stride = ${width} }, .data_size = sizeof(${id}), .data = ${id} }`);
  }
  descriptors.push(`    { "${name}", { ${variants.join(', ')} } },`);
}
output.push('static const struct { const char *name; lv_image_dsc_t sizes[3]; } icons[] = {',
  ...descriptors, '};', '');
await writeFile('packages/ui-box/dist/native/box_icons.inc', output.join('\n'));
