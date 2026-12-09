ANOTHER PAIR OF ARMS — THE OLD INTERNET EDITION
================================================

LOCAL PREVIEW
Windows: double-click START_LOCAL.bat. It starts a small local web server and opens the site in your browser.
Python 3 is used only for the preview server. If it is not installed, the launcher opens index.html directly.

Mac / Linux: open a terminal in this folder and run:

  python3 -m http.server 8765

Then visit http://127.0.0.1:8765/ . Press Ctrl+C in the terminal to stop the server.

HOSTING
This is a static website. It does not depend on GitHub. Upload the contents of this folder to GitHub Pages,
Neocities or another static host. Keep index.html beside the CSS and JavaScript files, and keep assets,
fonts and dream folders in place. The same project folder is used for local preview and hosting.

THE SITE (band first, then the strange part)
HOME       Band homepage: title, welcome, about, social links, visitor counter
MUSIC      SoundCloud player and track list
PHOTOS     Video archive, draggable photo prints, and a banner collection under the archive
GUESTBOOK  Guestbook and the doorway out of the normal part of the site
COSMOS     Interactive space scene with six banners in the middle, framed by GIFs
GARDEN     Digital garden and contact details
HOMEPAGE   A forgotten 1999 homepage with broken links and multiplying error windows
DESKTOP    Windows-style desktop, Space Arms, Catch the Notes, Dream and DOS prompt
BANNERS    Moving banner rows, a hand-arranged banner wall, link-to-us buttons and web ring
CREDITS    Credits and the optional full GIF archive

THE OLD WEB
One animated banner strip under the nav (the only thing moving at the top), animated GIF page breakers between
sections, beveled panels and hand-placed GIFs. Banners keep their own size and are only linked where the
destination is known. The CRT scanlines stay on. The spiral tile qch50247.gif has been removed.

PERFORMANCE
Decorative GIFs are lazy-loaded. A page-wide curator reserves fixed artwork first, then gives every other
visible GIF a unique source; byte-identical copies under different filenames count as the same artwork. The
collage layout measures text line boxes and keeps its decorations clear of readable content, including the
hand-built scenes. Collages are arranged in loose rows and only animate near the viewport. The larger scenes
go to sleep when they are off-screen. The full GIF archive is built only when someone opens it from Credits.

FILES
site.js       Builds the page and handles the banner lab, visitor counter, guestbook and photo viewer
scenes.js     Cosmos, Garden and the forgotten homepage scene
chaos.js      Themed GIF decoration around each section (Desktop is kept clean)
gif-curator.js Page-wide unique GIF allocator and duplicate-artwork guard
handmade.css  Band-first pages and hand-arranged banner pieces (uses the palette colours)
palette.css   Shared colour system and always-on CRT treatment
os.js         The Windows-style desktop and its programs
arcade.js     Space Arms
notes.js      Catch the Notes
fx.js         The opening-page entrance and small interface effects
media.js      Band links, music, videos and photo URLs
assets/       GIFs, background textures, sounds and image catalogues
fonts/        Local typefaces
dream/        The Dream program (runs in the desktop window)

NOTES
The supplied GIF artwork is kept intact. The tiled texture and small starfield are intentional repeating
wallpaper layers; foreground GIF artwork is allocated only once. The guestbook and visitor counter are saved
only in each visitor's browser, not shared across visitors. The Zelda game is removed. The remaining desktop
programs stay available.
