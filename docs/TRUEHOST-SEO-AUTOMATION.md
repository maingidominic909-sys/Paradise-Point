# Paradise Point SEO automation on Truehost

## Why GitHub Actions automatic runs are paused

The repository's GitHub-hosted runner probe failed before executing its first step. GitHub recorded runner_id=0, an empty runner name, and no steps. This is a runner allocation/account availability problem, not an SEO script failure.

Automatic push and scheduled triggers are therefore paused in:
- .github/workflows/seo-health.yml
- .github/workflows/indexnow.yml

The workflows remain available for manual dispatch after GitHub-hosted runners are restored. Do not interpret a successful GitHub deployment as proof that the separate Truehost website has received the files.

## Truehost/cPanel replacement

The live-site audit and IndexNow publisher is:
- scripts/submit-indexnow.php
- Key file: 3bf7bfe5e6ce8a89fd1b9969efb33d95.txt

Upload these from the repository to the matching locations under the Truehost account's public_html:
1. scripts/submit-indexnow.php -> public_html/scripts/submit-indexnow.php
2. 3bf7bfe5e6ce8a89fd1b9969efb33d95.txt -> public_html/3bf7bfe5e6ce8a89fd1b9969efb33d95.txt

The key file must contain only this exact value:
3bf7bfe5e6ce8a89fd1b9969efb33d95

In cPanel Terminal, run (replace CPANEL_USERNAME with the account username):
php -q /home/CPANEL_USERNAME/public_html/scripts/submit-indexnow.php

The script is CLI-only. It checks robots.txt, both sitemaps, each URL in sitemap.xml, page status/title/meta description/canonical/JSON-LD/noindex, and the publicly served IndexNow key. It will stop without submitting if a blocking check fails. On success it submits the checked URLs to IndexNow and reports the HTTP response.

After the first successful manual run, create a daily cPanel Cron Job using the same PHP command. The job must run on the Truehost server; GitHub Actions is not required.

## Launch verification boundaries

- A green Vercel deployment does not publish files to Truehost.
- A GitHub push does not upload files to Truehost.
- IndexNow is not active until the key file is publicly reachable and the cPanel script reports HTTP 200/202 acceptance.
- Google Search Console is not required for sitemap discovery, but Google indexing and ranking cannot be guaranteed by this script.
