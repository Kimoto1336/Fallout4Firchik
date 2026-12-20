#!/usr/bin/env python3
"""Check downloadable Fallout 4 console batch files."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]
BATCH = ROOT / "downloads" / "console-batches"
EXPECTED = {
    "materials.txt", "materials_light.txt", "crops.txt", "ammo.txt",
    "aid.txt", "caps_pins.txt", "fusion_cores.txt", "power_armor_frame.txt",
    "crafting_perks.txt", "special_10.txt", "level_50.txt",
    "perk_points_20.txt", "xp_5000.txt", "carry_weight.txt",
}
ALLOWED = re.compile(
    r"^(?:"
    r"player\.additem [0-9A-Fa-f]{8} [0-9]+" r"|"
    r"player\.addperk [0-9A-Fa-f]{8}" r"|"
    r"player\.setav (?:strength|perception|endurance|charisma|intelligence|agility|luck) 10" r"|"
    r"player\.setlevel 50" r"|"
    r'cgf "Game\.AddPerkPoints" 20' r'|'
    r"player\.modav (?:experience|carryweight) (?:5000|1000)" r"|"
    r"player\.placeatme 0002079E 1"
    r")$"
)
actual = {p.name for p in BATCH.glob("*.txt") if p.name != "README_RU.txt"}
if actual != EXPECTED:
    raise SystemExit(f"Batch files mismatch: missing={sorted(EXPECTED-actual)}, extra={sorted(actual-EXPECTED)}")
line_count = 0
for path in sorted(BATCH.glob("*.txt")):
    if path.name == "README_RU.txt":
        continue
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        if not ALLOWED.fullmatch(line.strip()):
            raise SystemExit(f"Unexpected command in {path.name}:{number}: {line!r}")
        line_count += 1
print(f"CONSOLE_BATCHES_OK files={len(EXPECTED)} commands={line_count}")
