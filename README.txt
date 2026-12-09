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

THE SITE
HOME       Band homepage, SoundCloud player, browser-local visitor counter and old-web button shelf
GUESTBOOK  Guestbook, album and rotating GIF ring
PHOTOS     Band photo archive and videos
COSMOS     Interactive space scene
GARDEN     Digital garden and contact details
HOMEPAGE   A forgotten 1999 homepage with broken links and multiplying error windows
DESKTOP    Windows-style desktop, Space Arms, Catch the Notes, Dream and DOS prompt
BANNERS    Moving banner rows, 88×31 button farm, web ring and banner maker
CREDITS    Credits and the optional full GIF archive

THE OLD WEB
The site now leans harder into the personal-homepage side of the 1990s: a moving banner rail under the nav,
a different animated GIF breaker between each section, non-repeating decorative GIFs across the main collages, large animated GIF scene backdrops, marquee dividers,
visitor-counter digits, beveled panels, an animated banner wall and a footer button farm. The Forgotten
Homepage remains part of the site. The desktop stays free of floating sticker GIFs.

PERFORMANCE
Decorative GIFs are lazy-loaded. Section collages are arranged in loose rows and only animate near the
viewport. The larger hand-built scenes go to sleep when they are off-screen. The full GIF archive is built
only when someone opens it from Credits.

FILES
site.js       Builds the page and handles the banner lab, visitor counter, guestbook and photo viewer
scenes.js     Cosmos, Garden and the forgotten homepage scene
chaos.js      Themed GIF decoration around each section (Desktop is kept clean)
os.js         The Windows-style desktop and its programs
arcade.js     Space Arms
notes.js      Catch the Notes
fx.js         The opening-page entrance and small interface effects
media.js      Band links, music, videos and photo URLs
assets/       GIFs, background textures, sounds and image catalogues
fonts/        Local typefaces
dream/        The Dream program (runs in the desktop window)

NOTES
The supplied GIF artwork is kept intact. The guestbook and visitor counter are saved only in each visitor's
browser, not shared across visitors. The Zelda game is removed. The remaining desktop programs stay available.
