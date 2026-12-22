"""Copy public site files into a dedicated snapshot. Never upload to Azure.

Run python3 .github/mirror/mirror_live_site.py <snapshot_directory>.
A failed gallery check aborts before any writes. Only an unreferenced file in
the previous manifest with a confirmed 404 is eligible for removal.
"""
import hashlib
import http.client
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

from gallery import JOURNEY, STAGES, check_photo, photo_paths

BASE = 'https://thesacredpathways.net'
HOSTS = ('thesacredpathways.net', 'www.thesacredpathways.net')
UA = {'User-Agent': 'SacredPathwaysGitHubMirror/1.0 (+https://github.com/yuliyaschreib-collab/thesacredpathways)'}
EXT = 'html|css|js|mjs|json|webp|png|jpe?g|gif|svg|ico|avif|glb|gltf|bin|hdr|ktx2|mp3|mp4|webm|ogg|wav|pdf|woff2?|ttf|otf|txt|xml|webmanifest'
PATH_IN_CODE = re.compile(r'["\'`(]((?:\.{1,2}/|/)?[\w\-./%]+\.(?:' + EXT + r'))(?:[?#][^"\'`)]*)?["\'`)]', re.I)
MANIFEST = '.github/mirror/manifest.txt'
CACHE = '.github/mirror/http-cache.json'


def get(path, etag=None):
    """Return status, bytes and validator. Retry temporary failures only."""
    headers = dict(UA)
    if etag:
        headers['If-None-Match'] = etag
    request = urllib.request.Request(BASE + urllib.parse.quote(path), headers=headers)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                if urllib.parse.urlsplit(response.url).netloc not in HOSTS:
                    raise ValueError(f'Unexpected host for {path}')
                return response.status, response.read(), response.headers.get('ETag')
        except urllib.error.HTTPError as exc:
            status = exc.code
            exc.close()
            if status < 500 and status not in (408, 429):
                break
        except (OSError, http.client.HTTPException):
            status = 0
        if attempt < 2:
            time.sleep(2 ** attempt)
    return status, b'', None


def fetch(root, cache, path):
    """Only reuse a local file when its bytes and the server's ETag both agree."""
    name = local_name(path)
    dest = root / name
    old, etag = None, None
    if name in cache and dest.is_file():
        expected, validator = cache[name]
        old = dest.read_bytes()
        if hashlib.sha256(old).hexdigest() == expected:
            etag = validator
    status, body, new_tag = get(path, etag)
    if status == 304 and etag:
        return 200, old, etag
    return status, body, new_tag


class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.refs = []

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if v and k in ('href', 'src', 'poster', 'data-src', 'content'):
                self.refs.append(v)
            elif v and k in ('srcset', 'data-srcset'):
                self.refs += [p.strip().split(' ')[0] for p in v.split(',') if p.strip()]


def same_site(ref, page):
    ref = ref.strip()
    if not ref or ref.startswith(('data:', 'mailto:', 'tel:', 'javascript:', '#', 'blob:')):
        return None
    u = urllib.parse.urlparse(urllib.parse.urljoin(BASE + page, ref))
    if u.scheme not in ('http', 'https') or u.netloc not in HOSTS:
        return None
    return urllib.parse.unquote(u.path or '/')


def local_name(path):
    return (path + 'index.html' if path.endswith('/') else path).lstrip('/')


def refs_of(path, body):
    text = body.decode('utf-8', 'replace')
    found = []
    if path.endswith('/') or path.endswith('.html'):
        p = Links(); p.feed(text); found += [same_site(r, path) for r in p.refs]
    if path.endswith('.css'):
        found += [same_site(r, path) for r in re.findall(r'url\(\s*["\']?([^"\')]+)', text)]
    if path.endswith(('.html', '/', '.js', '.mjs', '.json')):
        # Paths written in code resolve against the page that runs it, so try the file's folder and the site root.
        for m in PATH_IN_CODE.findall(text):
            if '//' in m:
                continue
            found.append(same_site(m, path))
            found.append(same_site('/' + re.sub(r'^(\.{1,2}/)+', '', m.lstrip('/')), '/'))
    return [f for f in found if f]


def safe_name(name):
    # Even a URL with encoded path components must stay under the snapshot.
    return (name and '\\' not in name and ':' not in name and name.isprintable()
            and all(part and not part.startswith('.') for part in name.split('/'))
            and not name.endswith('.md'))


def crawl(root, before, cache):
    files, tags, visited = {}, {}, set()
    queue = {'/', '/404.html', '/robots.txt', '/sitemap.xml', '/favicon.ico', '/' + JOURNEY}
    required = set()
    with ThreadPoolExecutor(max_workers=4) as pool:
        while queue:
            batch = sorted(path for path in queue if safe_name(local_name(path)))
            queue = set()
            for path, (status, body, tag) in zip(batch, pool.map(lambda p: fetch(root, cache, p), batch)):
                visited.add(path)
                name = local_name(path)
                if status != 200:
                    if path in ('/', '/' + JOURNEY) or name in required or name in before:
                        raise RuntimeError(f'Cannot back up {path} (HTTP {status}). Snapshot unchanged.')
                    continue  # speculative paths in scripts and optional files may not exist
                if name == JOURNEY:
                    required = photo_paths(body)
                    queue.update('/' + photo for photo in required)
                    print(f'Journey Map: checking {len(required)} photos.', flush=True)
                if name.startswith(STAGES):
                    check_photo(name, body)
                files[name] = body
                if tag:
                    tags[name] = [hashlib.sha256(body).hexdigest(), tag]
                if path.endswith(('/', '.html', '.css', '.js', '.mjs', '.json')):
                    queue.update(refs_of(path, body))
            queue.difference_update(visited)
        missing = required - files.keys()
        if missing:
            raise RuntimeError(f'Missing Journey Map photo: {min(missing)}')
        print(f'Validated {len(required)} Journey Map photos.')
        # Recheck files that were in the previous snapshot but are no longer linked.
        stale = sorted(before - files.keys())
        for name, result in zip(stale, pool.map(lambda n: fetch(root, cache, '/' + n), stale)):
            status, body, tag = result
            if status == 404:
                continue
            if status != 200:
                raise RuntimeError(f'Cannot confirm previous file {name} (HTTP {status})')
            if name.startswith(STAGES):
                check_photo(name, body)
            files[name] = body
            if tag:
                tags[name] = [hashlib.sha256(body).hexdigest(), tag]
    return files, tags


def main(root):
    manifest, validators = root / MANIFEST, root / CACHE
    before = set(manifest.read_text(encoding='utf-8').splitlines()) if manifest.exists() else set()
    if not all(safe_name(n) for n in before):
        raise ValueError('Invalid file in previous snapshot manifest')
    cache = json.loads(validators.read_bytes()) if validators.exists() else {}
    files, tags = crawl(root, before, cache)
    changed = 0
    for name, body in files.items():
        dest = root / name
        if dest.is_file() and dest.read_bytes() == body:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(body)
        changed += 1
    removed = before - files.keys()
    for name in sorted(removed):
        (root / name).unlink(missing_ok=True)
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text('\n'.join(sorted(files)) + '\n', encoding='utf-8', newline='\n')
    validators.write_text(json.dumps(tags, sort_keys=True, indent=1) + '\n', encoding='utf-8', newline='\n')
    print(f'Live files: {len(files)}. Written: {changed}. Removed after 404: {len(removed)}.')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
