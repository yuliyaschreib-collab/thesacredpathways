"""Check a local site and optionally build a clean, public-only release directory."""
import argparse
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from gallery import JOURNEY, check_photo, photo_paths
from mirror_live_site import BASE, EXT, MANIFEST, Links, local_name, safe_name, same_site

TOOLS = Path(__file__).resolve().parent


def public_file(name):
    return (safe_name(name) and re.search(r'\.(?:' + EXT + r')$', name, re.I)
            and (name.startswith(('assets/', 'food/', 'pages/', 'pathways/'))
                 or name in {'index.html', '404.html', 'background.png', 'yulia.png',
                             'robots.txt', 'sitemap.xml', 'favicon.ico', 'site.webmanifest'}))


class Page(Links):
    def __init__(self):
        super().__init__()
        self.meta = {}

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        if tag == 'meta':
            fields = dict(attrs)
            key = fields.get('property') or fields.get('name')
            self.meta[key] = (fields.get('content') or '').strip()


def check_page(name, page, public):
    html = page.read_text(encoding='utf-8')
    if not re.search(r'<title>\s*[^<\s]', html, re.I):
        raise ValueError(f'Missing page title in {name}')
    links = Page()
    links.feed(html)
    for key in ('description', 'og:image', 'twitter:image'):
        if not links.meta.get(key):
            raise ValueError(f'Missing {key} metadata in {name}')
    for key in ('og:image', 'twitter:image'):
        ref = links.meta[key]
        if not ref.startswith('https://'):
            raise ValueError(f'Use an absolute HTTPS preview image in {name}')
    for ref in links.refs:
        # The HTML parser also collects metadata values for social previews.
        if ' ' in ref or not re.search(r'\.(?:' + EXT + r')(?:[?#]|$)|/$', ref, re.I):
            continue
        path = same_site(ref, '/' + name)
        if path and local_name(path) not in public:
            raise ValueError(f'Missing local file {ref} linked by {name}')


def check_site(root):
    public = set((root / MANIFEST).read_text(encoding='utf-8').splitlines())
    if not {'index.html', JOURNEY}.issubset(public):
        raise ValueError('Missing homepage or Journey Map in public file list')
    for name in sorted(public):
        path = root / name
        if not public_file(name) or path.resolve() != path or not path.is_file() or not path.stat().st_size:
            raise ValueError(f'Unsafe, missing or empty public file: {name}')
        if name.endswith('.html'):
            check_page(name, path, public)
    if 'sitemap.xml' in public:
        entries = ET.parse(root / 'sitemap.xml').findall('.//{*}loc')
        for item in entries:
            url = (item.text or '').strip()
            if not url.startswith(BASE + '/') or local_name(url[len(BASE):]) not in public:
                raise ValueError(f'Invalid or missing sitemap destination: {url}')
        if not entries:
            raise ValueError('Empty sitemap')
        print(f'Checked {len(entries)} sitemap entries.')
    photos = photo_paths((root / JOURNEY).read_bytes())
    for name in sorted(photos):
        if name not in public:
            raise ValueError(f'Photo missing from public file list: {name}')
        check_photo(name, (root / name).read_bytes())
    for line in (TOOLS / 'chat-buttons.txt').read_text(encoding='utf-8').splitlines():
        if line.strip() and not line.lstrip().startswith('#') and line.split()[0] not in public:
            raise ValueError(f'Recipe missing from public file list: {line.split()[0]}')
    subprocess.run([sys.executable, str(TOOLS / 'check_chat_buttons.py'), str(root)], check=True)
    pages = sum(name.endswith('.html') for name in public)
    print(f'Verified {len(public)} public files, {pages} HTML pages and {len(photos)} Journey Map photos.')
    return public


def prepare(root, output=None):
    root = root.resolve()
    public = check_site(root)
    if output:
        output.mkdir(parents=True, exist_ok=False)
        for name in sorted(public):
            dest = output / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root / name, dest)
        print(f'Prepared {output}. No upload was made.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', type=Path, nargs='?', default=Path('.'))
    parser.add_argument('--output', type=Path, help='New directory for validated public files')
    args = parser.parse_args()
    prepare(args.root, args.output)
