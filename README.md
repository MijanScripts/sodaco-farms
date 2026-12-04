# Sodaco Farms

Frontend-only website. The root `index.html` is the shared shell. The five files under `pages/` contain the page markup; `css/` contains shared and page styles; `js/` contains the route loader and page modules. All five fragments load once, preserving hash routes (`#home`, `#about`, `#crops`, `#faq`, `#contact`) and in-page state.

Serve the repository through an HTTP static server (for example, `python3 -m http.server 8000`), not by double-clicking index.html. No backend and no runtime npm dependencies are needed.

`npm run validate` verifies structure and local assets. `npm run build` copies the static site to dist/. CI additionally installs Playwright and tests the site in Chromium at a GitHub Pages-style subpath. GitHub Pages can continue serving main from the root.

Image attribution: assets/images/ATTRIBUTION.md. Existing contact details and external translation functionality are unchanged.
