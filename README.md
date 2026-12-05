# AI Meeting Notes Organizer

Paste raw meeting notes, and an LLM organizes them into a structured results table.

> **Status:** works end to end. Paste notes into the page, click **Extract Action Items**, and get a table of tasks, owners and due dates.

## Tech stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4, in `frontend/`
- **Backend:** FastAPI on Python 3.11+, in `backend/`
- **LLM:** [Groq](https://console.groq.com) through its OpenAI-compatible API (the `openai` Python SDK), model set by `GROQ_MODEL` (default `openai/gpt-oss-120b`)

The browser calls the backend directly at `http://localhost:8000/extract`, and the backend allows the frontend's origin through CORS.

## Project structure

```
ai-meeting-notes-organizer/
├── backend/
│   ├── .env.example         # GROQ_API_KEY, GROQ_MODEL, CORS_ORIGINS
│   ├── main.py              # FastAPI app: POST /extract (action items via Groq)
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── globals.css      # Tailwind CSS entry
│   │   ├── layout.tsx       # root layout
│   │   └── page.tsx         # the page: notes textarea, extract button, results table
│   ├── lib/
│   │   └── api.ts           # extractActionItems(): POST http://localhost:8000/extract
│   ├── .env.example         # NEXT_PUBLIC_API_URL
│   ├── AGENTS.md            # Next.js notes for coding agents (maintained by Next.js)
│   ├── eslint.config.mjs
│   ├── next.config.ts
│   ├── package.json
│   ├── postcss.config.mjs   # Tailwind CSS plugin
│   └── tsconfig.json
├── .gitignore
└── README.md
```

## Getting started

You need Node.js 20.9+, Python 3.11+, and a Groq API key from https://console.groq.com/keys.

### Backend (http://localhost:8000)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env         # then set GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

Interactive API docs are at http://localhost:8000/docs.

### Frontend (http://localhost:3000)

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## API

### `POST /extract`

Send a raw meeting transcript; get back the action items in it.

```json
{ "transcript": "Alice: I'll send the Q3 revenue report to the whole team by December 12, 2026.\nCarol: I can update the onboarding docs by Friday.\nDave: Someone needs to book a venue for the January offsite." }
```

A transcript with those lines produces items like:

```json
{
  "action_items": [
    {
      "task": "Send the Q3 revenue report to the whole team",
      "owner": "Alice",
      "due_date": "2026-12-12",
      "source_text": "I'll send the Q3 revenue report to the whole team by December 12, 2026."
    },
    {
      "task": "Update the onboarding docs",
      "owner": "Carol",
      "due_date": null,
      "source_text": "I can update the onboarding docs by Friday."
    },
    {
      "task": "Book a venue for the January offsite",
      "owner": null,
      "due_date": null,
      "source_text": "Someone needs to book a venue for the January offsite."
    }
  ]
}
```

- The model is told not to invent owners or deadlines. `owner` is `null` when nobody is named.
- `due_date` is `YYYY-MM-DD`, or `null` unless the transcript gives a specific date. Relative deadlines such as "by Friday" come back as `null`, and the wording stays visible in `source_text`.
- The backend drops items with an empty `task`, normalizes other date spellings to `YYYY-MM-DD`, and sets dates it can't read unambiguously to `null`.

| Status    | Meaning                                                              |
| --------- | -------------------------------------------------------------------- |
| 422       | `transcript` is missing or blank                                     |
| 413       | The transcript is too long for your Groq plan's tokens-per-minute limit |
| 429       | Groq's rate limit was hit; try again shortly                         |
| 500       | `GROQ_API_KEY` is not set                                            |
| 502 / 504 | Groq returned an error or unusable output, or timed out              |

Interactive docs: http://localhost:8000/docs.

## Configuration

| Variable              | File                  | Default                 | Purpose                                         |
| --------------------- | --------------------- | ----------------------- | ----------------------------------------------- |
| `GROQ_API_KEY`        | `backend/.env`        | none (required)         | Groq API key                                    |
| `GROQ_MODEL`          | `backend/.env`        | `openai/gpt-oss-120b`   | Groq model ID                                   |
| `CORS_ORIGINS`        | `backend/.env`        | `http://localhost:3000` | Extra comma-separated origins allowed to call the API (any `localhost` / `127.0.0.1` port is always allowed) |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | `http://localhost:8000` | Backend base URL                                |

## Notes

- The frontend scripts run Next.js with webpack (`--webpack`) because Turbopack, the default bundler in Next.js 16.5, crashed on Windows with Node.js 24 whenever Tailwind CSS ran inside it. Tailwind is set up through PostCSS, which works with both bundlers, so removing the flag is all it takes to switch back once that's fixed.
- `backend/requirements.txt` pins `opentelemetry-api==1.45.3` because FastAPI 0.165.1 fails every request with 1.46.0. Remove the pin once FastAPI ships a fix.
- Groq shut down `llama-3.3-70b-versatile` for free and developer-tier accounts on 2026-08-16, so the default model is `openai/gpt-oss-120b`. Any chat model your account can use works through `GROQ_MODEL`.
- Groq rate limits depend on your account ([check yours](https://console.groq.com/settings/limits)). On a plan with 8,000 tokens per minute, a very long transcript can be rejected with 413.
