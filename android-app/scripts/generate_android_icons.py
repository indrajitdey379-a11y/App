
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "chitrobari-app-icon.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

if not SOURCE.exists():
    raise FileNotFoundError(f"App logo not found: {SOURCE}")

image = Image.open(SOURCE).convert("RGBA")

def create_icon(size, scale):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))

    content_size = int(size * scale)
    logo = ImageOps.contain(
        image,
        (content_size, content_size),
        method=Image.Resampling.LANCZOS
    )

    x = (size - logo.width) // 2
    y = (size - logo.height) // 2
    canvas.alpha_composite(logo, (x, y))

    return canvas

# Legacy launcher icons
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

    icon = create_icon(size, 0.86)
    icon.save(output_dir / "ic_launcher.png")
    icon.save(output_dir / "ic_launcher_round.png")

# Adaptive launcher foreground icons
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

    foreground = create_icon(size, 0.66)
    foreground.save(output_dir / "ic_launcher_foreground.png")

print("ChitroBari icons generated with adaptive safe padding.")
