import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';
import { expect } from 'playwright/test';
import * as box from '@nearic/ui-box';
import { checkStaticCatalog } from './static-catalog.mjs';

const directory = fileURLToPath(new URL('../../dist/', import.meta.url));
const prefix = '/nearic-design-system/';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(prefix.length));
  const requestedFile = relative.endsWith('/') || relative === '' ? relative + 'index.html' : relative;
  const file = path.resolve(directory, requestedFile);
  if (!file.startsWith(directory)) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(data);
  } catch { res.writeHead(404).end(); }
});

// Inspect the actual LVGL pixels, including the transparent touch padding.
async function checkSwitchShape(control) {
  await expect(control).toHaveAttribute('data-lvgl', 'Switch');
  const measure = await control.evaluate(async input => {
    const style = getComputedStyle(input);
    const image = new Image();
    image.src = style.backgroundImage.slice(5, -2);
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixel = (x,y) => [...ctx.getImageData(x,y,1,1).data];
    const mid = Math.floor(image.height / 2);
    const track = pixel(input.checked ? 13 : image.width - 13, mid);
    const thumb = [];
    for (let x = 0; x < image.width; x++) {
      const p = pixel(x, mid);
      if (p[3] > 240 && Math.abs(p[0] - track[0]) > 50) thumb.push(x);
    }
    return {
      hitWidth: input.offsetWidth, hitHeight: input.offsetHeight, opacity: Number(style.opacity),
      trackColor: track.join(','), thumbWidth: thumb.length, thumbLeft: thumb[0],
      thumbRight: image.width - thumb.at(-1) - 1,
      corner: pixel(2, mid - 12)[3], edge: pixel(2, mid)[3],
    };
  });
  assert(measure.hitWidth >= 44 && measure.hitHeight >= 44);
  assert(measure.corner < 20 && measure.edge > 240, 'Rounded rail ends');
  assert(Math.abs(measure.thumbWidth - 20) <= 2, JSON.stringify(measure));
  return measure;
}

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const catalog = 'http://127.0.0.1:' + server.address().port + prefix;
const base = catalog + 'storybook/';
let browser;
try {
  const legacyCSS = process.argv[2] && await readFile(process.argv[2], 'utf8');
  browser = process.env.NEARIC_TEST_CDP
    ? await chromium.connectOverCDP(process.env.NEARIC_TEST_CDP)
    : await chromium.launch();
  const context = await browser.newContext({ locale: 'en-US', reducedMotion: 'reduce', viewport: { width: 1280, height: 960 } });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  const direct = (id, mode = 'story') => page.goto(base + 'iframe.html?id=' + id + '&viewMode=' + mode);
  const switchStory = async id => {
    await direct('box-switch--' + id);
    const sw = page.getByRole('switch', { name: 'Уведомления' });
    await expect(sw).toBeVisible();
    if (legacyCSS) await page.addStyleTag({ content: legacyCSS });
    return sw;
  };

  const sw = await switchStory('off');
  await expect(sw).not.toBeChecked();
  const off = await checkSwitchShape(sw);
  assert(off.thumbLeft <= off.hitWidth / 4, 'Off thumb should sit on the left');
  await page.keyboard.press('Tab');
  await expect(sw).toBeFocused();
  await expect(sw).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(sw).toBeChecked();
  const on = await checkSwitchShape(sw);
  assert(on.thumbRight <= on.hitWidth / 4, 'On thumb should sit on the right');
  assert.notEqual(on.trackColor, off.trackColor);
  const locked = await switchStory('disabled');
  await expect(locked).toBeChecked(); await expect(locked).toBeDisabled();
  const muted = await checkSwitchShape(locked);
  assert(muted.opacity < on.opacity);
  await page.keyboard.press('Tab'); await expect(locked).not.toBeFocused();

  const index = await (await fetch(base + 'index.json')).json();
  const entries = Object.values(index.entries);

  const components = Object.keys(box).filter(name => /^[A-Z]/.test(name));
  assert(components.includes('Card'), 'The BOX profile must export the reusable surface');
  for (const component of components) {
    const group = entries.filter(entry => entry.title === 'BOX/' + component);
    const docs = group.find(entry => entry.type === 'docs'), story = group.find(entry => entry.type === 'story');
    assert(docs && story, 'Missing documentation or live example for ' + component);
    await direct(docs.id, 'docs');
    await expect(page.getByRole('heading', { name: 'Свойства', exact: true }), docs.id).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('table').first()).toContainText('Default');
    await expect(page.getByRole('heading', { name: 'Пример TSX' })).toBeVisible();
    await expect(page.locator('pre').filter({ hasText: 'from' }).first()).toContainText('@nearic/ui-box');
    await direct(story.id);
    const native = component === "VolumeControl" ? ".nr-volume canvas" : `[data-lvgl="${component}"]`;
    await expect(page.locator(native).first(), component + " renders through LVGL").toBeVisible();
    if (component === 'DecisionActions') {
      const pair = page.locator(native).first();
      assert.ok(await pair.evaluate(row => row.offsetWidth === row.closest('.nr-stack').clientWidth),
        'The choice pair uses the full sample width so both captions fit');
    }
    await expect(page.locator('#storybook-root [data-family="box"][data-platform="box"]').first()).toBeVisible();
  }

  for (const state of ['online', 'offline']) {
    await direct('box-statusindicator--' + state);
    const status = page.locator('[data-lvgl="StatusIndicator"]').first();
    await expect(status).toBeVisible();
    const width = await status.evaluate(el => el.offsetWidth);
    await page.addStyleTag({ content: '.nr-status .nr-text { font: 10px Arial !important; }' });
    const bounds = await status.evaluate(async el => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const image = new Image();
      image.src = getComputedStyle(el).backgroundImage.slice(5, -2);
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
      const ink = [];
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i]) ink.push(Math.floor(i / 4) % image.width);
      }
      return { width: el.offsetWidth, left: Math.min(...ink), right: Math.max(...ink) };
    });
    assert.equal(bounds.width, width, 'Browser fonts must not shrink the LVGL status');
    assert.ok(bounds.left > 0 && bounds.right < width - 1 && bounds.right > width / 2,
      'Both the dot and the last glyph fit inside the frame');
  }

  await direct('box-progress--indeterminate');
  const progress = page.locator('[data-lvgl="Progress"]');
  await expect(progress).toBeVisible();
  const unknown = await progress.evaluate(el => getComputedStyle(el).backgroundImage);
  await direct('box-progress--empty');
  await expect(progress).toBeVisible();
  assert.notEqual(await progress.evaluate(el => getComputedStyle(el).backgroundImage), unknown);

  await page.goto(catalog);
  const items = await page.evaluate(() => ['atoms','components'].flatMap(section =>
    window.catalogData[section].map(({id,component}) => ({id,component,section}))));
  assert.deepEqual(items.map(item => item.component).sort(), [...components].sort());
  await checkStaticCatalog(browser, catalog, entries, items);
  const componentPages = page.locator('.nav-entries a[href$=".html"]');
  await expect(componentPages).toHaveCount(components.length);
  const routes = await componentPages.evaluateAll(links => links.map(link => link.href));
  const catalogDocs = [];
  for (const route of routes) {
    await page.goto(route);
    const link = page.getByRole('link', { name: 'Свойства и TSX в Storybook' });
    await expect(link).toBeVisible();
    catalogDocs.push(await link.evaluate(element => new URL(element.href).searchParams.get('path')));
  }
  assert.deepEqual(catalogDocs.sort(), entries.filter(entry => entry.type === 'docs').map(entry => '/docs/' + entry.id).sort());

  // The prebuilt showcase and its generated controls
  // update the same args, including a boolean inherited from native HTML inputs.
  await page.goto(catalog + '#box/atoms/slider');
  const demo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const panel = demo.getByRole('group', { name: 'Параметры', exact: true });
  const slider = demo.getByRole('slider', { name: 'Яркость', exact: true });
  const sliderControl = panel.getByRole('slider', { name: 'Значение', exact: true });
  const lock = panel.getByRole('switch', { name: 'Блокировка', exact: true });
  await expect(slider).toHaveValue('60');
  await lock.focus();
  await lock.press('Space');
  await expect(lock).toBeChecked();
  await expect(slider).toBeDisabled();
  await lock.press('Space');
  await expect(lock).not.toBeChecked();
  await expect(slider).toBeEnabled();
  await slider.focus();
  await expect(slider).toHaveAttribute('data-lvgl', 'Slider');
  const previousFrame = await slider.evaluate(el => getComputedStyle(el).backgroundImage);
  await slider.press('ArrowRight');
  await expect.poll(() => slider.evaluate(el => getComputedStyle(el).backgroundImage)).not.toBe(previousFrame);
  await expect(sliderControl).toHaveValue('65');
  await sliderControl.press('Home');
  await expect(slider).toHaveValue('0');
  const minimum = panel.getByRole('spinbutton', { name: 'Минимум', exact: true });
  await minimum.fill('-10');
  await minimum.press('Tab');
  await expect(slider).toHaveAttribute('min', '-10');
  await expect(sliderControl).toHaveAttribute('min', '-10');
  await sliderControl.press('Home');
  await expect(slider).toHaveValue('-10');
  // On a roomy canvas the inspector occupies the right column.
  const stage = demo.locator('.nearic-demo-stage');
  const area = await stage.boundingBox();
  const sidebar = await panel.boundingBox();
  assert(area && sidebar && sidebar.x >= area.x + area.width - 1);
  assert(sidebar.width >= 279 && sidebar.width <= 321);
  const toggle = panel.getByRole('button', { name: 'Параметры', exact: true });
  await expect(toggle).toBeHidden();

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(minimum).toBeHidden();
    const compact = await stage.boundingBox();
    const trigger = await toggle.boundingBox();
    assert(compact && trigger && trigger.y >= compact.y + compact.height - 1);
    await toggle.focus();
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(minimum).toHaveValue('-10');
    await expect.poll(() => panel.evaluate(group => {
      const root = group.ownerDocument.documentElement;
      const bounds = group.getBoundingClientRect();
      return root.scrollWidth <= root.clientWidth + 1 &&
        [...group.querySelectorAll('input, select')].every(input => {
          const field = input.getBoundingClientRect();
          return field.left >= bounds.left - 1 && field.right <= bounds.right + 1;
        });
    }), { message: 'Controls must fit the preview at ' + width + ' px' }).toBe(true);
    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(minimum).toBeHidden();
  }

  await page.goto(catalog + '#box/atoms/button');
  const buttonDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const buttonPanel = buttonDemo.getByRole('group', { name: 'Параметры', exact: true });
  const buttonToggle = buttonPanel.getByRole('button', { name: 'Параметры', exact: true });
  await expect(buttonToggle).toHaveAttribute('aria-expanded', 'false');
  await buttonToggle.click();
  const caption = buttonPanel.getByRole('textbox', { name: 'Содержимое', exact: true });
  await caption.fill('');
  await caption.pressSequentially('Nearic BOX');
  const sampleButton = buttonDemo.getByRole('button', { name: 'Nearic BOX', exact: true });
  await expect(sampleButton).toBeEnabled();
  const variant = buttonPanel.getByRole('combobox', { name: 'Вариант', exact: true });
  await variant.selectOption('destructive');
  await expect(sampleButton).toHaveAttribute('data-variant', 'destructive');
  await buttonPanel.getByRole('switch', { name: 'Блокировка' }).click();
  await expect(sampleButton).toBeDisabled();
  await buttonToggle.click();
  await expect(caption).toBeHidden();
  await buttonToggle.click();
  await expect(caption).toHaveValue('Nearic BOX');
  await expect(variant).toHaveValue('destructive');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(buttonToggle).toBeHidden();
  await expect(caption).toBeVisible();
  await expect(sampleButton).toBeDisabled();

  await page.goto(catalog + '#box/components/box-actions');
  const decision = page.locator('[data-nearic-live][data-live-ready="true"]');
  await decision.getByRole('button', { name: 'Запустить', exact: true }).click();
  const reset = decision.getByRole('button', { name: 'Сбросить', exact: true });
  await expect(reset).toBeFocused();
  await expect(decision.locator('[data-feedback]')).toHaveText('Подтверждено');
  await reset.click();
  await expect(decision.getByRole('button', { name: 'Позже', exact: true })).toBeFocused();
  await expect(decision.locator('[data-feedback]')).toHaveText('Ожидается ответ');

  await page.goto(catalog + '?lang=en#box/components/box-volume');
  const volume = page.locator('[data-nearic-live][data-live-ready="true"]');
  const frame = volume.locator('canvas');
  await expect(frame).toBeVisible();
  await expect(frame).toHaveCSS('image-rendering', 'pixelated');
  const pixels = () => frame.evaluate(canvas => {
    const context = canvas.getContext('2d');
    const row = context.getImageData(0, 63, canvas.width, 1).data;
    const accent = getComputedStyle(canvas).getPropertyValue('--colors-accent').trim();
    let filled = 0;
    for (let i = 0; i < row.length; i += 4) {
      const rgb = (row[i] << 16) | (row[i + 1] << 8) | row[i + 2];
      if (rgb === Number.parseInt(accent.slice(1), 16)) filled++;
    }
    return filled;
  });
  await expect.poll(pixels).toBeGreaterThan(0);
  const initialFill = await pixels();
  await volume.getByRole('button', { name: 'Прибавить громкость' }).click();
  const level = volume.getByRole('slider', { name: 'Level', exact: true });
  await expect(level).toHaveValue('70');
  await expect.poll(pixels).toBeGreaterThan(initialFill);
  await level.press('End');
  await expect(volume.getByRole('button', { name: 'Прибавить громкость' })).toBeDisabled();
  await volume.getByRole('button', { name: 'Убавить громкость' }).press('Enter');
  await expect(level).toHaveValue('90');
  await level.press('Home');
  await level.press('ArrowRight');
  await expect(volume.locator('.nr-volume output')).toHaveText('1%');
  await volume.getByRole('switch', { name: 'Lock example', exact: true }).click();
  await expect(volume.getByRole('button', { name: 'Прибавить громкость' })).toBeDisabled();

  await page.setViewportSize({ width: 320, height: 240 });
  await direct('box-volumecontrol--adjust');
  await expect(page.locator('.nearic-demo-layout')).toHaveCount(0);
  const card = page.locator('.nr-card.nr-volume');
  await expect(card).toBeVisible();
  await expect(card.locator('canvas')).toBeVisible();
  for (const button of await card.getByRole('button').all()) {
    const bounds = await button.boundingBox();
    assert(bounds && bounds.height >= 44 && bounds.width >= 44);
  }
  const ssid = 'W'.repeat(32);
  await direct('box-networkrow--long-name');
  const network = page.locator('.nr-network');
  const networkName = network.locator('[data-field=connection]');
  await expect(network).toBeVisible();
  await expect(networkName).toHaveText(ssid);
  await expect(networkName).toHaveAttribute('title', ssid);
  await expect(networkName).toHaveCSS('text-overflow', 'ellipsis');
  assert.match(await network.ariaSnapshot(), new RegExp(ssid));
  const sizes = await network.evaluate(row => {
    const name = row.querySelector('[data-field=connection]');
    const rowBounds = row.getBoundingClientRect();
    const nameBounds = name.getBoundingClientRect();
    return { rowRight: rowBounds.right, nameRight: nameBounds.right, nameLength: name.scrollWidth, nameWidth: name.clientWidth };
  });
  assert(sizes.nameRight <= sizes.rowRight && sizes.nameLength > sizes.nameWidth, 'Long SSID must be visibly clipped inside the Wi-Fi row');
  await direct('box-networkrow--offline');
  await expect(networkName).toHaveText('Вне сети');
  await expect(networkName).not.toHaveAttribute('title', /.+/);
  await page.setViewportSize({ width: 1280, height: 960 });

  await page.goto(base + '?path=/story/box-iconbutton--variants');
  const preview = page.frameLocator('#storybook-preview-iframe');
  const liveButton = preview.getByRole('button', { name: 'Увеличить', exact: true });
  await expect(liveButton).toBeVisible();
  await page.locator('#control-variant').selectOption({ label: 'destructive' });
  await expect(liveButton).toHaveAttribute('data-variant', 'destructive');
  await page.locator('#control-label').fill('Уменьшить');
  const renamed = preview.getByRole('button', { name: 'Уменьшить', exact: true });
  await expect(renamed).toBeVisible();
  await page.locator('#control-disabled').press('Space');
  await expect(renamed).toBeDisabled();

  await direct('box-iconbutton--keyboard');
  const keyboardButton = page.getByRole('button', { name: 'Назад' });
  await expect(keyboardButton).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(keyboardButton).toBeFocused();
  await expect(keyboardButton).toHaveCSS('outline-style', 'solid');
  await keyboardButton.evaluate(el => el.addEventListener('click', () => { el.dataset.activated = 'yes'; }, { once: true }));
  await page.keyboard.press('Enter');
  await expect(keyboardButton).toHaveAttribute('data-activated', 'yes');

  await page.goto(base + '?path=/story/box-switch--off');
  const managerSwitch = preview.getByRole('switch', { name: 'Уведомления' });
  await expect(managerSwitch).not.toBeChecked();
  await page.locator('#control-checked').press('Space'); await expect(managerSwitch).toBeChecked();
  await managerSwitch.click(); await expect(page.locator('#control-checked')).not.toBeChecked();
  await page.locator('#control-disabled').press('Space'); await expect(managerSwitch).toBeDisabled();

  // Verify live C/LVGL animations, bleed (no badge/pulse clipping), touch targets at 320px, and reduced-motion pause.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const canvasHash = locator => locator.evaluate(canvas => {
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    let nonEmpty = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 0) nonEmpty++;
      hash = Math.imul(hash ^ data[i] ^ (data[i + 1] << 8) ^ (data[i + 2] << 16) ^ (data[i + 3] << 24), 16777619);
    }
    return { hash: hash >>> 0, nonEmpty, width: canvas.width, height: canvas.height };
  });

  await page.goto(catalog + '?lang=en#box/atoms/badge');
  const badgeDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  await expect(badgeDemo.locator('.nr-badge[data-lvgl="Badge"]')).toBeVisible();
  await expect(badgeDemo.getByRole('switch', { name: 'Outlined', exact: true })).toBeVisible();

  await page.goto(catalog + '#box/atoms/activity-dots');
  const dotsDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const dotsCanvas = dotsDemo.locator('.nr-activity-dots[data-lvgl="ActivityDots"] canvas.nr-lvgl-canvas');
  await expect(dotsCanvas).toBeVisible();
  const dotsA = await canvasHash(dotsCanvas);
  assert(dotsA.nonEmpty > 0, 'ActivityDots canvas must render visible pixels');
  await page.waitForTimeout(260);
  const dotsB = await canvasHash(dotsCanvas);
  assert.notEqual(dotsA.hash, dotsB.hash, 'Active ActivityDots must animate frames over time');
  await dotsDemo.getByRole('switch', { name: 'Активен', exact: true }).click();
  await page.waitForTimeout(80);
  const dotsStillA = await canvasHash(dotsCanvas);
  await page.waitForTimeout(240);
  const dotsStillB = await canvasHash(dotsCanvas);
  assert.equal(dotsStillA.hash, dotsStillB.hash, 'Inactive ActivityDots must stop animating');

  await page.goto(catalog + '#box/components/box-orb');
  const orbDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const orbCanvas = orbDemo.locator('.nr-orb[data-lvgl="NotificationOrb"] canvas.nr-lvgl-canvas');
  await expect(orbCanvas).toBeVisible();
  await expect(page.locator('.story-snapshot .nr-orb[data-lvgl="NotificationOrb"] canvas.nr-lvgl-canvas').first()).toBeVisible();
  const orbA = await canvasHash(orbCanvas);
  assert(orbA.width === 64 && orbA.height === 64, 'NotificationOrb canvas must include 10px bleed around 44px button');
  await page.waitForTimeout(260);
  const orbB = await canvasHash(orbCanvas);
  assert.notEqual(orbA.hash, orbB.hash, 'Pulsing NotificationOrb must animate frames over time');
  await orbDemo.getByRole('switch', { name: 'Пульс', exact: true }).click();
  await page.waitForTimeout(80);
  const orbStillA = await canvasHash(orbCanvas);
  await page.waitForTimeout(240);
  const orbStillB = await canvasHash(orbCanvas);
  assert.equal(orbStillA.hash, orbStillB.hash, 'NotificationOrb must stop animating when pulse is false');

  await page.goto(catalog + '#box/components/box-voice');
  const voiceDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const voiceCanvas = voiceDemo.locator('.nr-voice-bar[data-lvgl="VoiceBar"] canvas.nr-lvgl-canvas');
  await expect(voiceCanvas).toBeVisible();
  const voiceA = await canvasHash(voiceCanvas);
  await page.waitForTimeout(260);
  const voiceB = await canvasHash(voiceCanvas);
  assert.notEqual(voiceA.hash, voiceB.hash, 'Playing VoiceBar must animate wave bars over time');
  await voiceDemo.getByRole('switch', { name: 'Озвучивается', exact: true }).click();
  await page.waitForTimeout(80);
  const voiceStillA = await canvasHash(voiceCanvas);
  await page.waitForTimeout(240);
  const voiceStillB = await canvasHash(voiceCanvas);
  assert.equal(voiceStillA.hash, voiceStillB.hash, 'Paused VoiceBar must stop animating');

  await page.goto(catalog + '#box/components/box-waiting');
  const waitingDemo = page.locator('[data-nearic-live][data-live-ready="true"]');
  const waitingCanvas = waitingDemo.locator('.nr-waiting-pill[data-lvgl="WaitingPill"] canvas.nr-lvgl-canvas');
  await expect(waitingCanvas).toBeVisible();
  const waitA = await canvasHash(waitingCanvas);
  await page.waitForTimeout(260);
  const waitB = await canvasHash(waitingCanvas);
  assert.notEqual(waitA.hash, waitB.hash, 'Active WaitingPill must animate ActivityDots over time');
  await waitingDemo.getByRole('switch', { name: 'Блокировка', exact: true }).click();
  await page.waitForTimeout(80);
  const waitLockedA = await canvasHash(waitingCanvas);
  await page.waitForTimeout(240);
  const waitLockedB = await canvasHash(waitingCanvas);
  assert.equal(waitLockedA.hash, waitLockedB.hash, 'Disabled WaitingPill must stop animating');

  // Verify reduced-motion stops live animation immediately.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(catalog + '#box/components/box-orb');
  const reducedOrb = page.locator('[data-nearic-live][data-live-ready="true"] .nr-orb[data-lvgl="NotificationOrb"] canvas.nr-lvgl-canvas');
  await expect(reducedOrb).toBeVisible();
  await page.waitForTimeout(80);
  const redA = await canvasHash(reducedOrb);
  await page.waitForTimeout(240);
  const redB = await canvasHash(reducedOrb);
  assert.equal(redA.hash, redB.hash, 'prefers-reduced-motion: reduce must disable orb pulse animation');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // Verify 44x44 touch targets at 320x240 for all new BOX interactive blocks.
  await page.setViewportSize({ width: 320, height: 240 });
  for (const storyId of ['box-notificationorb--questions', 'box-voicebar--speaking', 'box-waitingpill--with-work', 'box-pagedots--sessions', 'box-chatbubble--question']) {
    await direct(storyId);
    await expect(page.getByRole('button').first()).toBeVisible();
    const buttons = await page.getByRole('button').all();
    assert(buttons.length > 0, 'Expected interactive buttons in ' + storyId);
    for (const button of buttons) {
      const bounds = await button.boundingBox();
      assert(bounds && bounds.height >= 44 && bounds.width >= 44, `Touch target < 44x44 in ${storyId}: ${JSON.stringify(bounds)}`);
    }
  }
  await page.setViewportSize({ width: 1280, height: 960 });

  assert.deepEqual(errors, []);
  console.log(components.length + ' typed components with Docs, catalog links, live C/LVGL animations and samples passed.');
  await context.close();
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
