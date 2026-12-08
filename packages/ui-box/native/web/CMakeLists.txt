cmake_minimum_required(VERSION 3.16)
project(box_preview C CXX ASM)
set(CONFIG_LV_BUILD_DEMOS OFF CACHE BOOL "")
set(CONFIG_LV_BUILD_EXAMPLES OFF CACHE BOOL "")
set(CONFIG_LV_USE_THORVG_INTERNAL OFF CACHE BOOL "")
set(LV_BUILD_CONF_PATH "${CMAKE_CURRENT_SOURCE_DIR}/lv_conf.h" CACHE PATH "")
include(FetchContent)
FetchContent_Declare(lvgl GIT_REPOSITORY https://github.com/lvgl/lvgl.git
    GIT_TAG v9.4.0 GIT_SHALLOW TRUE GIT_SUBMODULES "")
FetchContent_MakeAvailable(lvgl)
configure_file("${lvgl_SOURCE_DIR}/LICENCE.txt" "${CMAKE_BINARY_DIR}/LVGL-LICENSE" COPYONLY)
add_executable(box_preview preview.c widgets.c
    ../../dist/native/box_font_badge.c
    ../../dist/native/box_font_body.c ../../dist/native/box_font_label.c
    ../../dist/native/box_font_control.c ../../dist/native/box_font_heading.c ../../dist/native/box_font_title.c ../volume.c ../box_ui.c)
target_link_libraries(box_preview PRIVATE lvgl)
target_include_directories(box_preview PRIVATE .. ../../dist/native)
set_target_properties(box_preview PROPERTIES SUFFIX ".mjs")
target_link_options(box_preview PRIVATE --no-entry -sMODULARIZE -sEXPORT_ES6 -sSINGLE_FILE
    -sENVIRONMENT=web -sFILESYSTEM=0 -sEXPORTED_RUNTIME_METHODS=ccall,HEAPU8)

# Exercise the exact sources exported to consumers.
set(package_dir "${CMAKE_CURRENT_SOURCE_DIR}/../../dist/native")
add_executable(box_test test.c "${package_dir}/box_ui.c" "${package_dir}/volume.c")
target_include_directories(box_test PRIVATE "${package_dir}")
target_link_libraries(box_test PRIVATE lvgl)
