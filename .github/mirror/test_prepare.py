"""Check common mistakes before a full-site upload."""
import unittest

from prepare_site import public_file, check_page


class StubPage:
    def __init__(self, text):
        self.text = text

    def read_text(self, encoding):
        return self.text


class ReleaseTests(unittest.TestCase):
    def test_public_paths_only(self):
        for name in ['.github/workflows/ignore.yml', 'AGENTS.md', '../draft.html',
                     'assets/.env', '/tmp/file.html', 'assets/../../mail.txt',
                     'assets/private.key', 'public-site/index.html']:
            self.assertFalse(public_file(name), name)
        for name in ['index.html', 'sitemap.xml', 'assets/img/journey/stages/calais/001.webp']:
            self.assertTrue(public_file(name), name)

    def test_missing_asset_or_preview(self):
        source = """<title>Books</title>
            <meta name="description" content="Book">
            <meta property="og:image" content="https://thesacredpathways.net/assets/logo.jpg">
            <meta name="twitter:image" content="https://thesacredpathways.net/assets/logo.jpg">
            <a href="../pages/media.html#press">Media</a>"""
        files = {'assets/logo.jpg', 'pages/media.html'}
        check_page('pathways/books.html', StubPage(source), files)
        for name in files:
            with self.assertRaisesRegex(ValueError, 'Missing local file'):
                check_page('pathways/books.html', StubPage(source), files - {name})
        with self.assertRaisesRegex(ValueError, 'Missing og:image'):
            check_page('pathways/books.html', StubPage(source.replace('og:image', 'unknown')), files)
