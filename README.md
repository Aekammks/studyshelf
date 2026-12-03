<!--
  Student Names: Maksatkyzy Ayaulym, Erseit Venera, Berikkyzy Bayan
  Student IDs: 240116013, 240116029, 240116011
  Course: PED 379 — Web Programming
  Section: 03-p
  Assignment: Midterm 2 Project
-->
# StudyBuddy — Books and AI Study Chat

## Project concept
StudyBuddy helps students find books for any course topic and discuss them with an AI study assistant. A validated form collects the search, the app loads matching books from the **Open Library API** (books found on the internet) and shows them as cards. For any book the student can open a chat and talk to an assistant powered by the **Google Gemini API**, or ask for a short summary.

**Target users:** school and university students.

## Links
- GitHub repository: [(https://github.com/Aekammks/studybuddy.git)]
- Canva design: [(https://www.canva.com/design/DAHcpmwWIAU/kqwMwlbHwmIxs0kqyhpoog/edit)]
- Live application (GitHub Pages): [(http://127.0.0.1:5500/)]

## Features
- Semantic, responsive layout (Flexbox, Grid, media query), pastel design from Canva
- Custom form validation with inline messages and a success state (search form and chat form)
- `fetch` + `async/await` + `try/catch`, JSON parsing, dynamic DOM rendering
- Loading, success, empty-result and error states for the book search and the AI chat
- AI chat per book with history saved in `localStorage`, "Summarize this book" button
- Automatic retries and model fallback when Gemini is busy

## API information
| API | Used for | Key |
|---|---|---|
| Open Library Search API `https://openlibrary.org/search.json` | Finding books by topic | Not needed |
| Open Library Covers `https://covers.openlibrary.org/` | Book cover images | Not needed |
| Google Gemini API (`generateContent`, models `gemini-3.8-flash` with fallback to other Flash models) | AI study assistant in the chat | Yes — free key from https://aistudio.google.com/api-keys |

**Security:** the Gemini key is stored only in `config.js`, which is listed in `.gitignore` and never committed. The repository contains only `config.example.js` with a placeholder.

## Setup instructions
1. Clone the repo: `git clone [REPO URL]`
2. Open `index.html` in a browser (or use VS Code "Live Server").
3. Copy `config.example.js` to `config.js` and paste your Gemini API key there.
4. Fill in the form and press **Find books**, then **Discuss this book**.

## Group members and roles
| Member | ID | Role |
|---|---|---|
| Erseit Venera | 240116029 | [e.g. Canva design, HTML structure] |
| Maksatkyzy Ayaulym | 240116013 | CSS, responsive layout, testing |
| Berikkyzy Bayan | 240116011 | JavaScript validation, API integration, deployment |

All members contributed to design, coding, testing, documentation and defense preparation. Individual contributions are visible in the GitHub commit history.

## AI disclosure statement
> Fill in honestly and adjust to what really happened.

- **Tool used:** Claude (Anthropic) / GitHub Copilot.
- **Planning:** AI suggested the project idea (book finder + AI study chat) and the file structure.
- **Coding:** AI generated the first version of `index.html`, `styles.css` and `app.js`, including validation functions, the Open Library request and the Gemini chat request with retries.
- **Design:** the pastel layout was created by us in Canva; AI helped translate it into CSS.
- **Documentation:** AI drafted the README and AGENTS.md; we edited them.
- **Our work:** We reviewed, tested and understood all code, [LIST WHAT YOU CHANGED: e.g. changed colors, added field X, fixed bug Y], and wrote our own commits.
