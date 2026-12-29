"""Build the Pages copy of auto-nav.js without changing tracked source files."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

CATEGORIES = ('dev', 'api', 'security', 'media', 'fun', 'utility')


class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.fields = {'title': [], 'h1': []}
        self.active = None
        self.description = ''
        self.custom = {}
        self.redirect = False

    def handle_starttag(self, tag, attrs):
        if tag in self.fields and not self.fields[tag]:
            self.active = tag
        if tag == 'meta':
            attrs = dict(attrs)
            if (attrs.get('name') or '').lower() == 'description':
                self.description = attrs.get('content') or ''
            if (attrs.get('http-equiv') or '').lower() == 'refresh' and re.search(
                    r';\s*url\s*=', attrs.get('content') or '', re.I):
                self.redirect = True

    def handle_endtag(self, tag):
        if tag == self.active:
            self.active = None

    def handle_data(self, text):
        if self.active:
            self.fields[self.active].append(text)

    def handle_comment(self, text):
        text = text.strip()
        if text.startswith('desc:') and not self.description:
            self.description = text[5:].strip()
        if text.startswith('gwozai-nav:') and not self.custom:
            self.custom = json.loads(unquote(text.split(':', 1)[1]))


def entry_for(file):
    if file.name.endswith('.link.json'):
        info = json.loads(file.read_text(encoding='utf-8-sig'))
        url = info['url'].strip()
        parsed = urlsplit(url)
        if parsed.scheme not in ('http', 'https') or not parsed.hostname or parsed.username:
            raise ValueError(f'Invalid external URL in {file}')
        entry = {'url': url, 'title': info['title'], 'desc': info.get('desc', '')}
    else:
        parser = Metadata()
        parser.feed(file.read_text(encoding='utf-8-sig'))
        parser.close()
        if parser.redirect or parser.custom.get('hidden') is True:
            return None
        info = parser.custom
        title = ''.join(parser.fields['title']).strip() or ''.join(parser.fields['h1']).strip()
        title = re.sub(r'\s*[-|–—]\s*Gwozai\s*工具导航$', '', title, flags=re.I)
        entry = {'file': file.name, 'title': info.get('title') or title or file.stem,
                 'desc': info.get('desc', parser.description)}
    entry['title'] = ' '.join(entry['title'].split()) or file.stem
    entry['desc'] = ' '.join(entry['desc'].split())
    if 'icon' in info:
        light, dark, path = info['icon']
        if not (all(re.fullmatch(r'#[0-9a-fA-F]{6}', c) for c in (light, dark))
                and re.fullmatch(r'[MmZzLlHhVvCcSsQqTtAa0-9., +\-]+', path)):
            raise ValueError(f'Invalid icon in {file}')
        entry['icon'] = [light, dark, path]
    return entry


def build(root):
    inventory = {}
    for category in CATEGORIES:
        files = sorted((root / 'tools' / category).iterdir())
        entries = (entry_for(f) for f in files if f.is_file()
                   and (f.suffix.lower() in ('.html', '.htm') or f.name.endswith('.link.json')))
        inventory[category] = [entry for entry in entries if entry is not None]
        print(category, len(inventory[category]))
    target = root / 'js/auto-nav.js'
    source = target.read_text(encoding='utf-8')
    marker = 'const scannedTools = null;'
    if source.count(marker) != 1:
        raise ValueError('Navigation build marker missing')
    data = json.dumps(inventory, ensure_ascii=False, indent=2)
    target.write_text(source.replace(marker, f'const scannedTools = {data};'), encoding='utf-8')


if __name__ == '__main__':
    build(Path(sys.argv[1]))
