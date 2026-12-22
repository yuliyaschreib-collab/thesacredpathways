# The Sacred Pathways website

[Approved source](https://github.com/yuliyaschreib-collab/thesacredpathways/tree/main) · [Live backup](https://github.com/yuliyaschreib-collab/thesacredpathways/tree/live-backup) · [Website checks](https://github.com/yuliyaschreib-collab/thesacredpathways/actions/workflows/check-site.yml) · [Backup runs](https://github.com/yuliyaschreib-collab/thesacredpathways/actions/workflows/copy-live-website.yml)

Use this repository for all shared edits. The public website is hosted by Azure Static Web Apps. Merging into `main` does not update the public website.

## Prepare a change

1. Read [AGENTS.md](AGENTS.md). Start a fresh task branch from current `main`. When opening a pull request, confirm that its base is **yuliyaschreib-collab/thesacredpathways** on **main**. GitHub may offer the upstream repository instead.
2. Compare the affected files with the latest successful `live-backup` snapshot and other open changes. Bring any newer live edits into a separate reviewed change. Keep editorial drafts and access credentials private.
3. Edit only the files for this task. Add new public files to [manifest.txt](.github/mirror/manifest.txt), one relative path per line. Update [sitemap.xml](sitemap.xml) for new public pages. For a new map stop, update the stop's slug and photo count in [journey.json](assets/data/journey.json) and include the numbered WebP files in the same change.
4. Open a pull request. Check the rendered result on a phone and desktop for visual changes. Review the file differences and the **Verify public site** result before merging. A failed check should be fixed before publication.

## Review and package

The **Check website** workflow runs on pull requests to `main` and pushes to `main`. A manual run on `main` also provides a downloadable public-site artifact for three days. To build locally with Python 3.10 or newer, use a clean checkout and a new output directory.

```sh
python -B -m unittest discover -s .github/mirror
python -B .github/mirror/prepare_site.py . --output public-site
python -m http.server 8000 --bind 127.0.0.1 --directory public-site
```

The checker validates public file paths, page metadata, local file links, sitemap destinations, gallery files and listed recipe buttons. Only manifest files go into the release. Repository instructions, scripts, credentials and Git history stay outside. Review the result at http://127.0.0.1:8000/.

## Publish from GitHub

The repository owner publishes [through GitHub Actions](https://github.com/yuliyaschreib-collab/thesacredpathways/actions/workflows/azure-static-web-apps-salmon-river-07ebbf21e.yml) from the current `main`. Normal edits and merges leave the public site unchanged. Changes to the publishing workflow itself run only a connection check.

1. Review the exact revision, the website check and the latest [backup report](https://github.com/yuliyaschreib-collab/thesacredpathways/actions/workflows/copy-live-website.yml). Resolve unexpected differences first. Azure replaces the whole selected site.
2. Select **Run workflow** on **main**. **Check connection** verifies sign-in, the domain and the deployment permission without uploading anything.
3. Choose **Preview** to replace the [preview copy](https://salmon-river-07ebbf21e-preview.westus2.6.azurestaticapps.net/) only. Review changed pages on a phone and desktop. Preview URLs are public.
4. When Yuliya approves the current revision, run **Production** and tick the approval box. If main changed since review, check the new changes first. The workflow uploads the checked public folder and compares every uploaded file with its source.
5. Check the public URLs, buttons and gallery. Check the next automatic backup or run it manually. If an upload completed but verification failed, inspect the destination before retrying. For rollback, revert the affected changes through a reviewed pull request and publish the corrected main revision.

GitHub signs in through a Microsoft Entra identity for this repository's main branch. Its custom role is scoped to this static web app. The token is fetched inside the run and masked. Never copy it into chat, commits or logs. The owner check governs this workflow. Treat write access to the workflow and main as privileged. Neither the deployment nor the scheduled backup needs a local computer.

## Automatic backup

GitHub Actions is scheduled for minute 17 every three hours UTC. It can also be run manually from `main`. The job reads the live public website and writes to `live-backup` only. It never deploys. It checks each numbered gallery file against the map data, reuses unchanged files when the local checksum and HTTP validator agree, and checks recipe buttons before committing. A failed run leaves the previous snapshot intact. Review the failing step in **Backup runs**, resolve the cause and retry.

The backup covers public files discovered from the website and map. It does not contain private files, unlinked source material, Azure configuration or credentials. A backup can differ from approved work awaiting publication. Restore only reviewed files from a known good snapshot through a new branch.

## Recipe chat buttons

Every recipe page under `food/` carries an "Ask about this recipe" button (Symposium Page
Council). It is the same line on every page, just before `</body>`; Symposium works out which recipe's council to open
from the page's address. The pages are listed in `.github/mirror/chat-buttons.txt`:

```html
<script src="https://symposium-production.up.railway.app/embed/button.js" data-site="sacred-pathways" data-label="Ask about this recipe" data-color="#183820" defer></script>
```

A new recipe page can take the same line; its button appears once Symposium has made a council for it (ask Jaren).
Add the page to the button list when it is ready. Both the release check and the backup flag missing buttons.

## Domain and DNS

**Authoritative DNS location supplied by owner (10 November 2026):** Azure tenant `schreibsecondary.onmicrosoft.com`, subscription `6e057eb9-5a68-43d3-a168-f7d205100f6c`, resource group `thesacredpathways.net`, Azure DNS zone `thesacredpathways.net`. [Open record sets in Azure](https://portal.azure.com/#@schreibsecondary.onmicrosoft.com/resource/subscriptions/6e057eb9-5a68-43d3-a168-f7d205100f6c/resourceGroups/thesacredpathways.net/providers/Microsoft.Network/dnszones/thesacredpathways.net/recordsets). A `guru` CNAME should point to `lively-meadow-07fcd1c0f.3.azurestaticapps.net`. **Record creation/validation not yet confirmed.** Do not change parent domain nameservers, apex records or email records.


A website's *hosting* (Azure) and the domain's *authoritative DNS provider* may be separate. Never assume the DNS is in GitHub or Azure. Confirm the authoritative provider before editing DNS. Do not replace existing A, MX, TXT, or NS records. Do not switch the parent domain's nameservers while adding a `guru` subdomain.

## Separate private archive

Gurudev's Archive is a separate private Azure Static Web App, maintained from the private `guruji-atlas-private` GitHub repository. Never copy the archive, encrypted data, unlock key, or authenticated pages into this public repository.

## Cost/security

Avoid new paid Azure resources or upgrades without the owner's explicit approval. Never put deployment tokens or credentials in source files. This website uses federated sign-in. Keep all other apps and their credentials separate.
