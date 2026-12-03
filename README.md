# ECE 109 Final: Study Guide

A static study site for the ECE 109 (Patt & Patel, LC-3) final. It has:

- An hour-by-hour plan with a "you are here" marker
- A study guide organized by chapter
- An LC-3 quick reference
- Randomized drills
- An original 50-question practice final
- A grader for the class practice final

It's plain HTML, CSS and JS with no build step and no dependencies.

## Put it on GitHub Pages (about 3 minutes)

1. Go to https://github.com/new. Name the repo something like `ece109-final`, make it **Public**, and click **Create repository**.
2. On the new repo page, click **uploading an existing file**. Drag in **everything inside this folder**: `index.html`, `README.md`, `.nojekyll` and the `assets` folder. Then click **Commit changes**.
   - On a Mac, Finder hides `.nojekyll`. Press Cmd+Shift+. to show it. It's optional anyway.
3. Go to **Settings → Pages**. Under "Build and deployment", set Source = **Deploy from a branch**, Branch = **main**, folder = **/ (root)**, then click **Save**.
4. Wait about a minute and refresh. Your site will be at `https://<your-username>.github.io/ece109-final/`.

Or from a terminal inside this folder:

```bash
git init && git add . && git commit -m "ECE 109 final study site"
git branch -M main
git remote add origin https://github.com/<your-username>/ece109-final.git
git push -u origin main
```

Then do step 3 above.

**Running it locally:** just open `index.html` in a browser. Everything works offline.

## Editing

- **Schedule:** `assets/plan.js`. Each block is `[start, end, title, kind, [bullets]]`.
- **Practice Final B questions:** `assets/questions.js`.
- **Study guide and reference text:** `index.html`.
- Your answers, starred facts and timer are saved in your browser (localStorage) on each device.

## Note on course materials

Practice Final B and all explanations are original. The "Check class practice" page stores only the answer letters and short topic labels, not the instructor's questions or solutions. Before making the repo public, check whether your instructor minds the answer letters being posted. You could also delete that page, or keep the repo private (Pages on private repos needs GitHub Pro, which is free with the GitHub Student Developer Pack).
