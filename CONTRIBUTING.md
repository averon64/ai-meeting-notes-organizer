# Contributing to AI Meeting Notes Organizer

Thanks for your interest! Whether this is your first open-source contribution or your hundredth, you're welcome here.

## Good first issues

Issues labeled [`good first issue`](https://github.com/averon64/ai-meeting-notes-organizer/labels/good%20first%20issue) are small, self-contained, and point you to the code involved. To pick one up:

1. Comment on the issue to say you're working on it, so nobody duplicates your effort.
2. Ask questions in the issue whenever you're stuck. That's what it's there for.
3. Open a pull request that says `Closes #<issue number>`.

## Ideas for a first contribution

### 1. Export the results to CSV

Add a **Download CSV** button below the results table.

- **Where:** `frontend/app/page.tsx`. The `result` state already holds the rows.
- **Hints:** build the CSV in the browser and download it with a `Blob` and `URL.createObjectURL`. Wrap every field in double quotes and double any `"` inside it, so tasks containing commas, quotes or line breaks stay in one cell. Leave a missing owner or date as an empty cell rather than "Unassigned".
- **Done when:** the file opens correctly in Excel and Google Sheets, including a task that contains a comma and a quote.

### 2. Add Chinese language support

There are two independent parts, and each can be its own pull request.

- **Interface text:** the labels in `frontend/app/page.tsx` ("Extract Action Items", "Extracting...", "Unassigned", "Not specified" and the column headers) are hard-coded in English. Move them into one dictionary and add Chinese translations, chosen from `navigator.language` or a language switch.
- **Chinese meeting notes:** in `backend/main.py`, ask the model to write each `task` in the language of the notes (`SYSTEM_PROMPT`), add Chinese placeholder owners such as 未知 and 待定 to `_UNKNOWN_OWNERS`, and teach `normalize_due_date` to read dates like `2026年12月12日`.
- **Done when:** Chinese notes produce Chinese tasks with dates as `YYYY-MM-DD`, and English notes behave exactly as before.

### 3. Improve date parsing for phrases like "next Friday"

Relative deadlines such as "by Friday" or "next week" currently come back as `due_date: null` on purpose: without knowing when the meeting happened, any date would be a guess.

- **Idea:** accept an optional `meeting_date` in the request (the page could offer a date picker), have the model return the deadline phrase as written, and resolve it in Python relative to `meeting_date`. Deterministic code handles date arithmetic more reliably than an LLM; the [`dateparser`](https://pypi.org/project/dateparser/) package is one option.
- **Where:** `ExtractRequest`, `SYSTEM_PROMPT` and `normalize_due_date` in `backend/main.py`.
- **Done when:** "by Friday" in notes from Monday 2026-12-07 becomes `2026-12-11`, the meaning of "next Friday" (the 11th or the 18th?) is decided and documented, and deadlines still come back `null` when no meeting date is given.

## Development setup

Follow the [30-second quick start](README.md#30-second-quick-start) in the README. You need Node.js 20.9+, Python 3.11+ and a free Groq API key.

## Before you open a pull request

- **Frontend:** in `frontend/`, run `npm run lint` and `npm run build`. Both must pass.
- **Backend:** there's no automated test suite yet, so try your change in the interactive docs at http://localhost:8000/docs. Adding `pytest` tests for `normalize_due_date` and `extract_json_object` would be a great contribution in itself.
- **UI changes:** add a before/after screenshot to the pull request.
- **Secrets:** never commit `.env`, `.env.local` or an API key. `.gitignore` covers these files, but check `git status` before you commit.
- **Scope:** keep each pull request small and focused on one issue.

## Things that look odd but are intentional

- `npm run dev` and `npm run build` use `--webpack`, and `backend/requirements.txt` pins `opentelemetry-api`. The README's [Troubleshooting](README.md#troubleshooting) section explains why. Please keep both unless you're fixing the underlying problem.
- `owner` and `due_date` are `null` whenever the notes don't state them. The backend never guesses, so please don't add code that fills them with defaults.

## Pull request workflow

1. Fork the repository and create a branch, for example `git checkout -b csv-export`.
2. Make your change, following the style of the surrounding code: TypeScript strict mode and ESLint in the frontend, type-hinted Python in the backend.
3. Push the branch and open a pull request that explains what changed and why, and links the issue.
