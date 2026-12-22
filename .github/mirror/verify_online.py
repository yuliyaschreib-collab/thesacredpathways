"""Compare a prepared release with one of this website's two known public endpoints."""
import argparse
import hashlib
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

HOSTS = {
    'preview': 'salmon-river-07ebbf21e-preview.westus2.6.azurestaticapps.net',
    'production': 'thesacredpathways.net',
}


def verify(root, environment):
    base = 'https://' + HOSTS[environment] + '/'
    def matches(file):
        path = file.relative_to(root).as_posix()
        url = base + ('' if path == 'index.html' else quote(path))
        request = urllib.request.Request(url, headers={'Cache-Control': 'no-cache'})
        local = hashlib.sha256(file.read_bytes()).digest()
        for attempt in range(3):
            try:
                with urllib.request.urlopen(request, timeout=25) as response:
                    if (response.status == 200 and response.url.startswith(base)
                            and hashlib.sha256(response.read()).digest() == local):
                        return None
            except OSError:
                pass
            if attempt < 2:
                time.sleep(2 ** attempt)
        return path

    paths = sorted(p for p in root.rglob('*') if p.is_file())
    if not (root / 'index.html').is_file():
        raise ValueError('Missing prepared homepage')
    with ThreadPoolExecutor(max_workers=4) as pool:
        changed = [p for p in pool.map(matches, paths) if p]
    print(f'{environment}: {len(paths) - len(changed)} of {len(paths)} files match the prepared release.')
    if changed:
        print('First differences or unavailable files:', ', '.join(changed[:12]))
        raise SystemExit(1)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', type=Path)
    parser.add_argument('environment', choices=HOSTS)
    args = parser.parse_args()
    verify(args.root, args.environment)
