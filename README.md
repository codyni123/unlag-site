# Unlag site

Home, support and privacy pages for Unlag, the jet lag planner. Served by GitHub Pages at https://codyni123.github.io/unlag-site/

- `build.py` writes every HTML file, `sitemap.xml` and `llms.txt`. Edit it or `parts/`, never the HTML.
- `parts/home.html` is the home page. `parts/trip.js` runs the plan at the top, `parts/page.js` the light curve and the "I can't do this" demo.
- `parts/plans.json` holds real plans from the app's engine, and every chart on the page is drawn from them. Its step wording should match the app's.
- `parts/privacy.md` is a copy of the policy in the app.
- `style.css` starts with the tokens: type, space, corners, and the colors for light and dark. Yellow is light, black is dark, indigo is sleep and green is the body clock. Keep those meanings.
- The pictures in `img/shots/` come from the app in the simulator.
- `UPDATED` in `build.py` is the date in the sitemap. Set it to the day you publish.
- `SUPPORT_EMAIL=... ./publish.sh` builds and publishes.
- On release day, set `APP_STORE` in `build.py`. The App Store badge then replaces "Coming soon".
- The build links `style.css` with a version (`style.css?v=…`), so a browser can't pair a new page with the old styles. Build after changing it.

## What changed in January 2027

- **Top of the page:** it takes the color of the current instruction: yellow for light, black for dark, indigo for sleep. "Next step" walks through a real trip.
- **Light chart:** a sun you drag through your first day in London or Los Angeles.
- **Pictures:** all app screens are new, in light and dark, with iPad and the Lock Screen.
- **Every page:** one set of type sizes, spaces and colors, and the address bar follows light and dark mode.
