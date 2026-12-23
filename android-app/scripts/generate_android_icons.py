
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "chitrobari-app-icon.png"

RES = ROOT / "android" / "app" / "src" / "main" / "res"

if not SOURCE.exists():
    raise FileNotFoundError(f"App logo not found: {SOURCE}")

image = Image.open(SOURCE).convert("RGBA")

# Standard Android launcher icon sizes.
launcher_sizes = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

for folder, size in launcher_sizes.items():
    output_dir = RES / folder
    output_dir.mkdir(parents=True, exist_ok=True)

    icon = image.resize(
        (size, size),
        Image.Resampling.LANCZOS
    )

    icon.save(output_dir / "ic_launcher.png")
    icon.save(output_dir / "ic_launcher_round.png")

# Adaptive icon foreground canvas sizes (108 dp).
adaptive_sizes = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}

for folder, size in adaptive_sizes.items():
    output_dir = RES / folder
    output_dir.mkdir(parents=True, exist_ok=True)

    foreground = image.resize(
        (size, size),
        Image.Resampling.LANCZOS
    )

    foreground.save(output_dir / "ic_launcher_foreground.png")

print("ChitroBari Android icons generated successfully.")
