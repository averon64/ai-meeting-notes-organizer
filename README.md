# AI Meeting Notes Organizer

Paste raw meeting notes and get back a table of action items, with owners and deadlines, extracted by AI.

<!-- Screenshot placeholder: save a screenshot as docs/screenshot.png, then replace this comment
     and the quote below with:
     ![Meeting notes on top, extracted action items below](docs/screenshot.png) -->

> 📸 **Screenshot coming soon.** The app is a single page: a large text box for your notes, an **Extract Action Items** button, and a results table with **Task**, **Owner** and **Due Date** columns. A missing owner shows as a grey *Unassigned* and a missing date as a grey *Not specified*. For example:

| Task                                         | Owner         | Due Date        |
| -------------------------------------------- | ------------- | --------------- |
| Send the Q3 revenue report to the whole team | Alice         | 2026-12-12      |
| Update the onboarding docs                   | Carol         | *Not specified* |
| Book a venue for the January offsite         | *Unassigned*  | *Not specified* |
| Prepare the investor demo                    | Bob and Carol | 2026-12-20      |

## 30-second quick start

You need Node.js 20.9+, Python 3.11+ and a free Groq API key from [console.groq.com/keys](https://console.groq.com/keys).

```bash
git clone https://github.com/averon64/ai-meeting-notes-organizer.git
cd ai-meeting-notes-organizer
```

**Terminal 1: backend** on http://localhost:8000

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then put your key after GROQ_API_KEY=
uvicorn main:app --reload --port 8000
```

**Terminal 2: frontend** on http://localhost:3000

```bash
cd frontend
npm install
npm run dev
```

Open the URL that `npm run dev` prints, paste your notes, and click **Extract Action Items**.

## Tech stack

| Layer    | Tech                                              | Role                                                   |
| -------- | ------------------------------------------------- | ------------------------------------------------------ |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 | One page: paste notes, click, read the table           |
| Backend  | FastAPI (Python 3.11+)                            | One endpoint, `POST /extract`, validated with Pydantic |
| LLM      | Groq free tier, model `openai/gpt-oss-120b`       | Fast hosted inference via Groq's OpenAI-compatible API |

**How it works:** the page sends your notes to the backend, which asks the model for JSON at temperature 0 and tells it not to invent owners or deadlines. The backend then checks the answer: it drops items without a task, normalizes dates to `YYYY-MM-DD`, and uses `null` for anything the notes don't state. The page renders the result.

Groq's free tier covers personal use. At the time of writing, `openai/gpt-oss-120b` allows 1,000 requests a day and 8,000 tokens a minute ([check your limits](https://console.groq.com/settings/limits)).

## API

`POST /extract` takes `{ "transcript": "..." }` and returns `{ "action_items": [...] }`. Each item has a `task`, an `owner` (or `null`), a `due_date` (`YYYY-MM-DD` or `null`) and the `source_text` it came from. For example, the line *"Alice: I'll send the Q3 revenue report to the whole team by December 12, 2026."* becomes:

```json
{
  "task": "Send the Q3 revenue report to the whole team",
  "owner": "Alice",
  "due_date": "2026-12-12",
  "source_text": "I'll send the Q3 revenue report to the whole team by December 12, 2026."
}
```

Relative deadlines such as "by Friday" come back as `null` on purpose; [CONTRIBUTING.md](CONTRIBUTING.md) has ideas for improving that. Interactive docs are at http://localhost:8000/docs.

| Status    | Meaning                                                               |
| --------- | --------------------------------------------------------------------- |
| 422       | `transcript` is missing or blank                                      |
| 413 / 429 | Groq's token or rate limit was hit; shorten the notes or wait a minute |
| 500       | `GROQ_API_KEY` is not set                                             |
| 502 / 504 | Groq returned an error or unusable output, or timed out               |

## Configuration

| Variable              | File                  | Default                 | Purpose                                                                                     |
| --------------------- | --------------------- | ----------------------- | ------------------------------------------------------------------------------------------- |
| `GROQ_API_KEY`        | `backend/.env`        | none (required)         | Your Groq API key                                                                           |
| `GROQ_MODEL`          | `backend/.env`        | `openai/gpt-oss-120b`   | Any Groq chat model your account can use                                                    |
| `CORS_ORIGINS`        | `backend/.env`        | `http://localhost:3000` | Extra origins allowed to call the API (every `localhost` / `127.0.0.1` port always is) |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | `http://localhost:8000` | Backend URL, if it doesn't run on port 8000                                                 |

## Project structure

```
ai-meeting-notes-organizer/
├── backend/
│   ├── main.py            # FastAPI app: POST /extract, prompt, validation
│   ├── requirements.txt
│   └── .env.example       # copy to .env
├── frontend/
│   ├── app/page.tsx       # the page: textarea, button, results table
│   ├── lib/api.ts         # calls POST /extract
│   └── ...                # Next.js, Tailwind and ESLint config
├── CONTRIBUTING.md
└── README.md
```

## Troubleshooting

- **"Could not reach the backend…"**: start the backend (terminal 1). If you open the page from a host other than `localhost` or `127.0.0.1`, add its origin to `CORS_ORIGINS`.
- **Port 3000 is already in use**: Next.js moves to the next free port, which works fine because every localhost port is allowed.
- **`model_not_found`**: Groq retired `llama-3.3-70b-versatile` for free accounts on 2026-08-16. Set `GROQ_MODEL` to one of the [models your account can use](https://console.groq.com/docs/models).

Two things look odd but are deliberate:

- The frontend runs on webpack (`--webpack`) because Turbopack, the default bundler in Next.js 16.5, crashed on Windows with Node.js 24 whenever Tailwind ran inside it. Tailwind goes through PostCSS, so removing the flag is all it takes to switch back once that's fixed.
- `backend/requirements.txt` pins `opentelemetry-api==1.45.3` because FastAPI 0.165.1 fails every request with 1.46.0. Remove the pin once FastAPI ships a fix.

## Contributing

Contributions are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) and look for issues labeled [`good first issue`](https://github.com/averon64/ai-meeting-notes-organizer/labels/good%20first%20issue).
