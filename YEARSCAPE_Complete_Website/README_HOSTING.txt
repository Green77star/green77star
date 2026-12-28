YEARSCAPE — THE GLOBAL YEARBOOK COLLECTION
Portable collector's edition | December 2026
Includes the original colorful invitation page at index.html, local collection
at collection.html, all 28 books from 2023–2026 across seven interests,
56 PDF editions, cover artwork, locally bundled original vocal anthem and
PDF reader. Search, filters, bookmarks, and the rotating featured edition
remain available. Both reading formats and downloads are included.

EXTRACT AND HOST
Extract this ZIP. Keep index.html and the other files/folders together at the
web root (or a single subdirectory). Upload to a static website hosting
provider. No application build, ChatGPT account, database or API key is
needed for the core reading experience.
Serve .mjs as text/javascript or application/javascript, .pdf as application/pdf,
.mp3 as audio/mpeg, and .wasm as application/wasm. HTTPS is recommended.
To preview locally, open a terminal in the extracted folder and run:
  python3 -m http.server 8000
(Windows: py -m http.server 8000)
Then visit http://localhost:8000/. Use a local HTTP server rather than
double-clicking index.html, which may block the PDF.js module.

The books and images are local, as are the PDF viewer and audio files.
Links to videos, official websites, photo credits and licenses still need
internet access. Music requires a user gesture in browsers that block autoplay.
Preserve credits, source links and PDF.js notices when rehosting.
The export has no ChatGPT access gate; configure your chosen host's access
controls before sharing if you want private circulation.

OPTIONAL VISITOR COUNT AND FEEDBACK (INDEPENDENT BACKEND)
If you want a shared visitor count and aggregate feedback on your new host,
run the included portable_server.py on a Python 3 host. It serves the site and
provides same-origin API endpoints backed by a fresh local SQLite database.
From the extracted directory:
  python3 portable_server.py --host 127.0.0.1 --port 8000
For deployment behind a reverse proxy, configure HTTPS and process management
with your hosting provider. Bind to the interface required by your provider.
Set --database /path/outside/web/root/yearscape.sqlite3 to persist the database
outside public files; the default is a directory under your home directory.
Run python3 portable_server.py --help for settings.
The count is approximate distinct browsers on the new installation. Aggregate
daily engagement and feedback are stored in SQLite; no old visitor records
or analytics data are included. A plain static host hides the visitor/feedback
controls because it has no shared database; it does not call the old website.
The original daily ChatGPT maintenance automation is not transferred. Use your
own process to update books, catalog.js, artwork and site files. The included
maintenance notes are guidance for the exported copy, not an active schedule.

IMPORTANT: The books are intended for personal reading/review. Commercial
reproduction rights to some third-party images were not cleared. Keep
credits and check any additional permissions needed before broader use.
