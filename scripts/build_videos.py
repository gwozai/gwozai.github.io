"""Generate the static video catalog for GitHub Pages and local previews."""
import json
from pathlib import Path
import sys


def build(directory):
    extensions = {'.mp4', '.webm', '.mov', '.m4v', '.ogv', '.ogg', '.mkv', '.avi'}
    entries = [
        {'file': path.name, 'bytes': path.stat().st_size}
        for path in sorted(directory.iterdir())
        if path.is_file() and path.suffix.lower() in extensions
    ]
    (directory / 'index.json').write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )


if __name__ == '__main__':
    build(Path(sys.argv[1]))
