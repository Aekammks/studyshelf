<!--
  Student Names: Maksatkyzy Ayaulym, Erseit Venera, Berikkyzy Bayan
  Student IDs: 240116013, 240116029, 240116011
  Course: PED 379 — Web Programming
  Section: 03-p
  Assignment: Midterm 2 Project
-->
# AGENTS.md — Instructions for AI assistants

## Project
StudyBuddy: educational web app (AI quiz generator) for PED 379 Midterm 2.

## Hard rules
1. Use ONLY standard HTML5, CSS3 and vanilla ES6+ JavaScript. No Bootstrap, Tailwind, jQuery or other frameworks.
2. All styles go in `styles.css`. No inline styles. No inline event attributes (`onclick` etc.) — use `addEventListener`.
3. Use semantic HTML, `<label for>` matching `id` for every form control, and `alt` text for meaningful images.
4. Layout must use Flexbox or Grid and include a mobile media query.
5. API calls: `fetch()`, `async/await`, `try/catch`, JSON parsing. Always show loading, success, empty and error states.
6. NEVER hardcode or commit API keys. Keys live only in `config.js` (gitignored); only `config.example.js` with a placeholder is committed. Do not create files containing secrets.
7. Every source file starts with the header comment (names, IDs, course, section, assignment) in the right comment syntax.
8. Code style: 2-space indentation, descriptive names, short comments only where needed.

## Responsible AI use
- Explain every change you make so students can learn and defend it orally.
- Prefer small, understandable suggestions over big rewrites.
- Do not invent API behavior; refer to official docs (https://ai.google.dev/api).
- Students must review, test and understand all generated code.

## Structure
```
index.html  styles.css  app.js  README.md  AGENTS.md  assets/images/
```
