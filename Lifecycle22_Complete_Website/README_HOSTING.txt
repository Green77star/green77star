LIFECYCLE 22 — LIFE'S PRACTICAL COMPANION
Portable website | First collection | December 2026

QUICK START — HOST ANYWHERE
1. Extract this ZIP file.
2. Upload the extracted files and folders, with index.html at the web root,
   to a static website host (or the folder you want to use as the site root).
3. Visit your new website address. No application build, database, API key,
   ChatGPT login, or paid service is required by these files.
4. Keep every folder in its original relative location. Serve .mjs as
   text/javascript or application/javascript, .pdf as application/pdf,
   .mp3 as audio/mpeg, and .wasm as application/wasm.
   HTTPS is recommended for online hosting.

LOCAL PREVIEW
From the extracted directory, where index.html is located, run:
    python3 -m http.server 8000
(On Windows, use py -m http.server 8000 if Python is installed.)
Open http://localhost:8000/ in your browser. Opening the HTML directly by
double-clicking may block the PDF reader because of browser file restrictions.

WHAT IS INCLUDED
- index.html, style.css, app.js: the responsive collection and mobile reader.
- catalog.js: all ten books' structured text, resource links and photo credits.
- pc-reader.js and pdfjs/: full-page landscape viewer, with local PDF.js
  runtime, fonts, CMaps and license.
- books/: 20 complete PDFs (10 mobile and 10 PC landscape, 22 pages each).
- assets/photos/: credited local photographs.
- assets/every-chapter.mp3: original instrumental theme.
- covers/: local cover previews.
The site's core content works without contacting the original host. External
reference links, license and credit links, and YouTube videos still require
internet access. Playback starts after the reader interacts with a guide or
the music button, subject to browser autoplay rules.

ACCESS AND PRIVACY
The downloaded edition is a static website, without the original ChatGPT
owner-only access gate. If you want private circulation on your new host,
configure that host's authentication or access controls before publishing.
The included site has no visitor analytics or server-side user accounts.

MAINTENANCE
You can edit HTML/CSS/JS and catalog.js using a text editor. Updating a
chapter in catalog.js changes the web reader only; replace the associated
mobile and PC PDF and cover files to keep the two editions consistent.
Preserve the image attribution and original license references in the site
and PDFs, as well as the third-party PDF.js notices in pdfjs/.
The editorial guides are general educational information, not personalized
medical, legal or financial advice. Verify local requirements and current
rules as appropriate.
