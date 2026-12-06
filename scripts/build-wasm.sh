#!/usr/bin/env bash
set -eu
build=node_modules/.box-wasm
emcmake cmake -S packages/ui-box/native/web -B "$build" -DCMAKE_BUILD_TYPE=MinSizeRel
cmake --build "$build" --target volume --parallel 4
cp "$build/volume.mjs" packages/ui-box/dist/volume.mjs
cp "$build/LVGL-LICENSE" packages/ui-box/dist/native/LVGL-LICENSE
