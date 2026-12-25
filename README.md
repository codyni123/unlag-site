# Unlag site

Home, support and privacy pages for Unlag, the jet lag planner. Served by GitHub Pages at https://codyni123.github.io/unlag-site/

- `build.py` writes every HTML file. Edit it or `parts/`, never the HTML.
- `parts/plans.json` holds real plans from the app's engine. The home page phone, charts and "I can't do this" demo draw them.
- `parts/privacy.md` is a copy of the policy in the app.
- `SUPPORT_EMAIL=... ./publish.sh` builds and publishes.
- On release day, set `APP_STORE` in `build.py`. The App Store badge then replaces "Coming soon".
