ROAM 33 — AI TRAVEL COMPANION
Portable website | December 2026
The five original country guides (Poland, Romania, Bulgaria, Australia, India).
5 x 33-page books, 10 PDF editions, including mobile scroll and full landscape PC.
Every country's locally bundled original country-inspired soundtrack, source
links, photography credits, and search/filter controls are included.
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

Edit catalog.js, app.js, HTML and CSS to change web content. Replace the
associated mobile and PC PDFs if editing their content. Verify changing
travel conditions and travel advisories before departure.
