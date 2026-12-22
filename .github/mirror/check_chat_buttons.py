"""After the copy: every page in chat-buttons.txt must still carry its "Ask about this recipe" button.

  python .github/mirror/check_chat_buttons.py <repo_root>

Exits 1 and names the pages when a button is gone (usually an upload from a folder that predates the button), so the
scheduled run shows as failed and GitHub emails whoever looks after this job. It changes nothing on the website.
"""
import os, sys

ROOT = sys.argv[1]
LIST = os.path.join(os.path.dirname(__file__), 'chat-buttons.txt')
SCRIPT = 'symposium-production.up.railway.app/embed/button.js'
missing = []
for line in open(LIST, encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    page, key = line.split()
    path = os.path.join(ROOT, page)
    text = open(path, encoding='utf-8', errors='replace').read() if os.path.exists(path) else ''
    if SCRIPT not in text or ('data-site="%s"' % key not in text and 'data-council="%s"' % key not in text):
        missing.append(page)
if missing:
    print('The chat button is missing from the live site on:')
    for page in missing:
        print('  ' + page)
    print('Add the button line back to these pages (see WEBSITE_OPERATIONS.md) and upload again.')
    sys.exit(1)
print('All chat buttons are in place.')
