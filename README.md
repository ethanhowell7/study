# EC 205 Final Prep

A study site for the EC 205 (Fundamentals of Economics) cumulative final, Fall 2026. It's plain HTML, CSS and JavaScript with no build step and nothing to install.

## What's inside

| Tab | What it does |
|---|---|
| **Home** | The study plan with breaks, a "Right now" card for the current block, exam details, and a progress summary |
| **Learn** | 24 lessons (10 macro, 14 micro) with graphs, formulas, worked examples from the exams, traps, a 3-question quick check, plus the professor's exact exam-topic list with a self-rating for each |
| **Practice** | 288 multiple-choice questions with worked explanations: smart review, each past exam, by topic, retry missed, flagged, and a timed 50-question mock final |
| **Drills** | 22 kinds of randomized calculation problems (elasticity, CPI, real GDP, unemployment, output gap, comparative advantage, equilibrium, taxes, quotas, surplus…) with step-by-step solutions |
| **Graph lab** | A live supply-and-demand graph: ceilings, floors, quotas, taxes, subsidies, world trade, tariffs and externalities, with consumer surplus, producer surplus, revenue and deadweight loss computed |
| **Formulas** | Every formula on one printable sheet |
| **Flashcards** | 91 terms with "Again / Got it" spaced repetition |
| **Progress** | Mastery by topic and exam, mock final history, and a backup code to move progress between devices |

Progress is saved in your browser's local storage. Each browser and device keeps its own copy, so use **Progress → Back up** to move it.

## Use it without GitHub

Download the folder and double-click `index.html`. Everything works offline. Only the web font needs internet; without it the site falls back to your system font.

## Put it on GitHub

1. Create a repository on github.com. Choose **Private** (see the warning below).
2. Upload everything in this folder, keeping the folder structure: `index.html` must sit at the top level of the repository. On the repo page use **Add file → Upload files** and drag in the folder's contents. Alternatively, from a terminal:
   ```bash
   cd ec205-final-prep
   git init
   git add .
   git commit -m "EC 205 final prep site"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/ec205-final-prep.git
   git push -u origin main
   ```

### ⚠️ Before turning on GitHub Pages

`data/questions-exams.js` and `img/exams/` contain questions from your professor's exams, which come from the Macmillan test bank. **A GitHub Pages website is public on the internet even when the repository is private.** Posting those questions publicly could break course or academic-integrity rules.

- **To keep them private:** keep the repo private, don't enable Pages, and open the site from a downloaded copy (double-click `index.html`).
- **To publish a public site:** delete `data/questions-exams.js` and the `img/exams/` folder first. The site still works without them: lessons, drills, the graph lab, formulas, flashcards and the 40 original practice questions all stay.

### Turn on GitHub Pages (public version only)

On the repo, go to **Settings → Pages → Build and deployment**. Set Source to **Deploy from a branch**, Branch to **main**, and folder to **/ (root)**, then click Save. After a minute the site is live at `https://YOUR-USERNAME.github.io/ec205-final-prep/`. The empty `.nojekyll` file tells GitHub to serve the files as they are.

## Edit it

- **Schedule:** `data/plan.js`. Times are 24-hour (`"17:00"`); the comments at the top list the button actions.
- **Lessons:** `data/lessons.js`. Graphs are described in data coordinates and drawn by `js/graph.js`.
- **Formulas, flashcards, exam topic list:** `data/content.js`
- **Questions:** `data/questions-exams.js` (from exams) and `data/questions-extra.js` (original). Each question looks like this:
  `{"id":"NEW-1","src":"NEW","n":1,"t":"ext","s":"question text","o":["option A","option B"],"a":1,"e":"explanation"}`
  `t` is the lesson id and `a` is the index of the correct option, counting from 0.
- **Drills:** `js/drills.js` (each drill is a small generator function)
- **Graph lab:** `js/lab.js`

## Files

```
index.html              page shell
css/style.css           all styles (light + dark mode, print styles)
js/graph.js             tiny SVG graph helper
js/drills.js            randomized calculation drills
js/lab.js               graph lab math + drawing
js/app.js               everything else (routing, plan, practice, cards, progress)
data/plan.js            study schedule (edit me)
data/lessons.js         24 lessons
data/content.js         formulas, flashcards, exam topic checklist
data/questions-extra.js 40 original questions (safe to publish)
data/questions-exams.js 248 exam questions (keep private)
img/exams/              figures cropped from the exams (keep private)
```
