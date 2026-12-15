# C++ Programming and Data Structures — an interactive textbook

A static, GitHub Pages–ready course in the style of Daniel Liang’s
*Introduction to C++ Programming and Data Structures*, 5th edition. It follows
the 27-chapter table of contents exactly, and every program is C++17.

Every chapter has:

- **Readings** — short sections with definitions, tables, warnings, and key points.
- **Listings** — complete programs with the exact output they produce.
- **Walkthroughs** — a step player that highlights the current line and shows the
  value of every variable at that step.
- **Worked examples** — the problem, the reasoning, the program, the output, a discussion.
- **Practice problems** — a hint, a full solution, expected output, and an explanation.
- **Self-check** — multiple-choice questions with explanations and saved answers.

The **Run** button compiles the program with real `g++` on a remote build server
(Wandbox) and shows the compiler messages and the program output. Progress is
kept in the browser's local storage.

## Run it locally

No build step is needed. Serve the folder and open the page:

```bash
python3 -m http.server 3000
```

Then open <http://localhost:3000>. Opening `index.html` directly from the file
system also works, but a local server is closer to GitHub Pages.

## Publish with GitHub Pages

**Option A — deploy from a branch (simplest)**

1. Push this folder to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
4. Choose branch `main` and folder `/ (root)`, then save.

**Option B — GitHub Actions**

The workflow in `.github/workflows/pages.yml` deploys on every push to `main`.
Set **Settings → Pages → Source** to *GitHub Actions* once, then push.

The `.nojekyll` file stops GitHub from filtering folders that start with an
underscore.

## Layout

```
index.html              app shell and script order
css/style.css           all styling, including print styles
js/app.js               router, renderers, walkthrough player, search, g++ runner
content/chNN-NN.js      chapter data, one file per group of chapters
tools/verify.js         schema check + compiles and runs every C++ program
CONTENT_SCHEMA.md       the data format for a chapter
```

## Add or edit a chapter

Chapters are plain data. Read `CONTENT_SCHEMA.md`, copy a nearby entry in
`content/`, and keep the chapter `id` unique. Then check the whole book:

```bash
node tools/verify.js
```

The verifier loads every content file, checks the structure (ids, sections,
walkthrough line numbers, quiz answers), compiles every program with
`g++ -std=c++17`, runs it with its declared `stdin`, and compares the real
output with the `output` field. It exits non-zero if anything differs.

Any program that reads with `cin` needs a `stdin` field with the values in
reading order. `cin` does not echo the typed text, so end every prompt with
`endl`; the printed `output` is then exactly what the program prints.

## Notes

- **Run** sends the program to `https://wandbox.org/api/compile.json`, which
  compiles it with `g++` and returns the output. The readings work offline; only
  **Run** needs a network connection.
- The book is a teaching companion written from scratch. It is not the Pearson
  text and does not reproduce it.
