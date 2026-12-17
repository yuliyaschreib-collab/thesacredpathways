"""Copies the live thesacredpathways.net into this repository, so GitHub always matches the website.

The site is uploaded to Azure from a local folder, not from GitHub. This script reads the public website (plain GET
requests, one at a time) and writes every file it finds into the repository. It never deploys anything.

  python .github/mirror/mirror_live_site.py <repo_root>

- Pages are found by following links in HTML, url() in CSS, and file paths written in scripts and JSON.
- Files it copied before are listed in .github/mirror/manifest.txt. A listed file is removed only when the live site
  answers 404 for it. Files the mirror did not create (this script, notes, workflows) are never touched.
- If the home page cannot be read, nothing changes.
"""
import os, re, sys, time, urllib.error, urllib.parse, urllib.request
from html.parser import HTMLParser

BASE = 'https://thesacredpathways.net'
HOSTS = ('thesacredpathways.net', 'www.thesacredpathways.net')
UA = {'User-Agent': 'SacredPathwaysGitHubMirror/1.0 (+https://github.com/yuliyaschreib-collab/thesacredpathways)'}
EXT = 'html|css|js|mjs|json|webp|png|jpe?g|gif|svg|ico|avif|glb|gltf|bin|hdr|ktx2|mp3|mp4|webm|ogg|wav|pdf|woff2?|ttf|otf|txt|xml|webmanifest'
PATH_IN_CODE = re.compile(r'["\'`(]((?:\.{1,2}/|/)?[\w\-./%]+\.(?:' + EXT + r'))(?:[?#][^"\'`)]*)?["\'`)]', re.I)
ROOT, MANIFEST = sys.argv[1], os.path.join(sys.argv[1], '.github', 'mirror', 'manifest.txt')


def get(path):
    """(status, body); status 0 on a network error."""
    try:
        with urllib.request.urlopen(urllib.request.Request(BASE + urllib.parse.quote(path), headers=UA), timeout=60) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b''
    except Exception:
        return 0, b''
    finally:
        time.sleep(0.1)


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


def crawl():
    files, seen, queue = {}, set(), ['/', '/404.html', '/robots.txt', '/sitemap.xml', '/favicon.ico']
    while queue:
        path = queue.pop(0)
        if path in seen:
            continue
        seen.add(path)
        status, body = get(path)
        if status != 200:
            if path == '/':
                sys.exit('The home page could not be read (status %s). Nothing was changed.' % status)
            continue
        files[local_name(path)] = body
        queue += [r for r in refs_of(path, body) if r not in seen]
    return files


def main():
    files = crawl()
    before = set()
    if os.path.exists(MANIFEST):
        before = {l.strip() for l in open(MANIFEST, encoding='utf-8') if l.strip()}
    changed = 0
    for name, body in files.items():
        dest = os.path.join(ROOT, name)
        if os.path.exists(dest) and open(dest, 'rb').read() == body:
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, 'wb').write(body); changed += 1
    removed = 0
    for name in sorted(before - set(files)):
        status, _ = get('/' + name)
        if status == 404 and os.path.exists(os.path.join(ROOT, name)):
            os.remove(os.path.join(ROOT, name)); removed += 1
        elif status != 404:
            files[name] = None  # still live, just not found by this crawl: keep it listed
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(sorted(files)) + '\n')
    print('Live files: %d. Written: %d. Removed (404 on the live site): %d.' % (len(files), changed, removed))


if __name__ == '__main__':
    main()
