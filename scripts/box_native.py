"""Export the resolved BOX profile and the portable LVGL widget."""
import re
import shutil
from pathlib import Path


def export_native(box, directory: Path):
    target = directory / "native"
    target.mkdir()
    lines = ["#pragma once", ""]
    for group, entries in box.items():
        for key, value in entries.items():
            name = f"BOX_{group}_{key}".upper().replace("-", "_")
            if re.fullmatch(r"#[0-9a-fA-F]{6}", value):
                literal = "0x" + value[1:]
            elif re.fullmatch(r"\d+px", value):
                literal = value[:-2]
            elif group == "opacity":
                literal = str(round(float(value) * 255))
            else:
                continue
            lines.append(f"#define {name} {literal}")
    (target / "box_tokens.h").write_text("\n".join(lines) + "\n")
    source = directory.parent / "native"
    for name in ("volume.c", "volume.h", "box_ui.c", "box_ui.h"):
        shutil.copyfile(source / name, target / name)
    shutil.copyfile(source / "web/LICENSE", target / "FONT-LICENSE")
