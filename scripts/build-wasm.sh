#!/usr/bin/env bash
set -eu
node scripts/build-box-icons.mjs
node scripts/build-box-fonts.mjs
build=node_modules/.box-wasm
emcmake cmake -S packages/ui-box/native/web -B "$build" -DCMAKE_BUILD_TYPE=MinSizeRel
cmake --build "$build" --target box_preview box_test --parallel 4
node "$build/box_test.js"
cp "$build/box_preview.mjs" packages/ui-box/dist/box.mjs
cp "$build/LVGL-LICENSE" packages/ui-box/dist/native/LVGL-LICENSE
