# Recipe Vault

A recipe manager that runs entirely in the browser — save recipes with photos, plan a weekly
menu, generate a grocery list, and walk through a step-by-step cook mode. No backend, no build
step: just static HTML, CSS, and JavaScript, with data kept in the browser's `localStorage`.

## Features

- Recipe cards with tags, calories, cost, and prep/cook time
- Ingredient and step editor with drag-free reordering, per-step photos and timers
- Weekly meal planner with daily/weekly calorie & cost totals
- Grocery list generator from planned recipes
- Cook mode with step timers
- Export/import/share recipes as self-contained `.svg` files (the image doubles as a data backup)
- Light/dark mode and six accent color themes
- Installable as a mobile/tablet home-screen app (PWA manifest)

## Running locally

No build step is required. Any static file server works, for example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly in a browser.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to "Deploy from a branch", pick the `main`
   branch and the `/ (root)` folder, then save.
4. GitHub will publish the site at `https://<username>.github.io/<repo-name>/` within a minute
   or two.

No GitHub Actions workflow is needed — the app is plain static files, so the built-in Pages
branch deployment is enough. The included `.nojekyll` file tells GitHub Pages to serve the files
as-is instead of running them through Jekyll.

## Data & privacy

All recipes, the planner, and the grocery list are stored in the browser's `localStorage` on
whatever device/browser you use — nothing is sent to a server. Use the SVG export (or "Download
All Recipes as SVG" in Settings) to back up or move your data to another device.
