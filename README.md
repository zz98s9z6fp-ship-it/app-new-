# GENLUMA — Shift Reports

A single-device shift reporting app. All data is stored in **this browser** using
`localStorage` — it is not shared between devices and is not backed up to a server.

> ⚠️ This app records sensitive client health information (diagnoses, medications,
> mental-health ratings). Because data lives unencrypted in one browser, this build
> is intended for single-worker / single-device use. For a multi-worker tool with
> shared, secured records you would need a hosted database (e.g. Supabase/Firebase).

---

## Run it locally

You need [Node.js](https://nodejs.org) (version 18 or newer) installed.

```bash
npm install      # one time — downloads dependencies
npm run dev      # starts a local server, open the URL it prints
```

To make the production files:

```bash
npm run build    # creates a "dist" folder with the finished site
npm run preview  # optional: preview the built site locally
```

---

## Option 1 — Host on GitHub Pages (free, automatic)

1. Create a new repository on GitHub (e.g. `shift-reports`).
2. Upload **all these files** to it (keep the folder structure, including the
   `.github` folder). You can drag-and-drop on github.com, or use Git:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Every push to `main` now auto-builds and publishes. Your live link appears under
   **Settings → Pages** (looks like `https://USERNAME.github.io/REPO/`).

The included workflow (`.github/workflows/deploy.yml`) handles the build for you —
you do **not** need to run `npm run build` yourself for GitHub Pages.

---

## Option 2 — Host on Netlify or Vercel (free, drag-and-drop)

1. Run `npm install` then `npm run build` on your computer.
2. Go to [netlify.com](https://app.netlify.com/drop) (or vercel.com) and
   **drag the `dist` folder** onto the page.
3. You get an instant HTTPS link. Done.

(Or connect the GitHub repo to Netlify/Vercel and it builds automatically —
build command `npm run build`, publish directory `dist`.)

---

## Notes

- **Data location:** everything is saved in the browser under `localStorage`.
  Clearing the browser's site data, or using a different browser/device, starts
  fresh with no records.
- **Backups:** there is no automatic backup. Treat the device as the only copy.
- `base: "./"` in `vite.config.js` makes the build work from a domain root OR a
  GitHub Pages subfolder without changes.
