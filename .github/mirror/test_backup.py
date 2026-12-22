"""Offline regression tests. No network, Git pushes or Azure credentials."""
import base64
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import mirror_live_site as mirror
from gallery import JOURNEY, STAGES, photo_paths

WEBP = base64.b64decode(
    'UklGRjoAAABXRUJQVlA4IC4AAACwAQCdASoCAAIAAUAmJaACdLoABdQAAP7xTa+1KIKS1L/6yv/1lf/rK/3dgAAA'
)


def journey(count=1, slug='one-stop'):
    return json.dumps({'stops': [{'photos': 0}, {'slug': slug, 'photos': count}]}).encode()


class BackupTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.photo = STAGES + 'one-stop/001.webp'
        self.site = {
            '/': b'<a href="/books.html">Books</a>',
            '/books.html': b'<img src="/example.jpg">',
            '/example.jpg': b'image',
            '/' + JOURNEY: journey(),
            '/' + self.photo: WEBP,
        }

    def get(self, path, etag=None):
        if path not in self.site:
            return 404, b'', None
        if etag and path.endswith('.webp'):
            return 304, b'', None
        return 200, self.site[path], '"test"'

    def backup(self):
        with patch.object(mirror, 'get', side_effect=self.get):
            mirror.main(self.root)

    def test_counts_and_padding(self):
        paths = photo_paths(journey(101))
        self.assertEqual(len(paths), 101)
        for n in ['001', '010', '100', '101']:
            self.assertIn(STAGES + 'one-stop/' + n + '.webp', paths)

    def test_invalid_map(self):
        for data in [journey(-1), journey(True), journey(2.5), journey(0),
                     journey(slug='../bad'), journey(slug='a/b'), b'not json']:
            with self.subTest(data=data), self.assertRaises(ValueError):
                photo_paths(data)

    def test_more_photos_and_cached_files(self):
        self.backup()
        self.assertEqual((self.root / 'example.jpg').read_bytes(), b'image')
        self.assertEqual((self.root / self.photo).read_bytes(), WEBP)
        self.site['/' + JOURNEY] = journey(2)
        second = self.photo.replace('001', '002')
        self.site['/' + second] = WEBP
        self.backup()
        self.assertIn(second, (self.root / mirror.MANIFEST).read_text().splitlines())
        self.assertEqual((self.root / second).read_bytes(), WEBP)
        (self.root / self.photo).write_bytes(b'local corruption')
        self.backup()
        self.assertEqual((self.root / self.photo).read_bytes(), WEBP)

    def test_failed_snapshot_preserves_previous_files(self):
        self.backup()
        self.site['/'] = b'changed'
        self.site['/' + JOURNEY] = journey(2)
        second = self.photo.replace('001', '002')
        prior = (self.root / mirror.MANIFEST).read_bytes()
        for data in [None, b'<html>404</html>', WEBP[:-4]]:
            if data is not None:
                self.site['/' + second] = data
            with self.subTest(data=data), self.assertRaises((RuntimeError, ValueError)):
                self.backup()
            self.assertEqual((self.root / self.photo).read_bytes(), WEBP)
            self.assertEqual((self.root / mirror.MANIFEST).read_bytes(), prior)
            self.assertNotEqual((self.root / 'index.html').read_bytes(), b'changed')

    def test_missing_photo_even_if_previously_cached(self):
        self.backup()
        del self.site['/' + self.photo]
        with self.assertRaisesRegex(RuntimeError, '001.webp'):
            self.backup()
        self.assertEqual((self.root / self.photo).read_bytes(), WEBP)

    def test_unlinked_files_removed_only_after_404(self):
        self.backup()
        self.site['/books.html'] = b'no image link'
        self.backup()
        self.assertTrue((self.root / 'example.jpg').exists())
        del self.site['/example.jpg']
        self.backup()
        self.assertFalse((self.root / 'example.jpg').exists())

    def test_skip_non_public_references(self):
        self.site['/'] = b'<a href="/.git/config">x</a><a href="/%2e%2e/pass">x</a>'
        self.site['/.git/config'] = b'invalid'
        self.backup()
        self.assertFalse((self.root / '.git').exists())
