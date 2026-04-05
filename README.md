# RoastMyUI

An AI-powered UI/UX design critique tool. Upload a screenshot and get instant feedback — from savage roasts to professional UX analysis — powered by local Ollama vision models and Supabase.

---

## Features

- **Three critique modes** — Brutal (savage humor), Constructive (professional UX review), Quick (3-sentence take)
- **AI vision analysis** via Ollama (`kimi-k2.5:cloud`) — runs entirely on your machine
- **Scoring system** — 0–100 overall score with letter-grade equivalents (Fire / Good / Okay / Needs Help / Disaster)
- **Category breakdown** — Visual Hierarchy, Typography, Color Theory, Layout & Spacing, Usability, Accessibility
- **Shareable roast cards** — server-generated PNG cards for social sharing
- **Public gallery** — browse and share past roasts
- **Supabase backend** — PostgreSQL database + Storage for image hosting

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, Lucide Icons |
| Backend | FastAPI (Python 3.11+), Uvicorn |
| AI | Ollama (`kimi-k2.5:cloud` vision model) |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage |
| Image Generation | Pillow |

---

## Prerequisites

- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running
- A [Supabase](https://supabase.com) project

---

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/your-username/roastmyui.git
cd roastmyui
```

### 2. Supabase

**Database:** In the Supabase SQL Editor, run the contents of `database/schema.sql`.

**Storage:** Create a public bucket named `designs` in Supabase Storage → Buckets.

### 3. Ollama

Pull the required model:

```bash
ollama pull kimi-k2.5:cloud
```

### 4. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=kimi-k2.5:cloud
```

Install dependencies and start:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 5. Frontend

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`.

---

## Project Structure

```
roastmyui/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + all endpoints
│   │   ├── config.py            # Pydantic settings (env vars)
│   │   └── services/
│   │       ├── ollama_service.py  # Ollama vision API integration
│   │       ├── ai_parser.py       # Parse AI response into structured data
│   │       └── roast_card.py      # Generate shareable PNG cards (Pillow)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── ModeSelector.jsx   # Brutal / Constructive / Quick picker
│   │       ├── UploadZone.jsx     # Drag-and-drop image upload
│   │       ├── LoadingScreen.jsx  # Animated loading state
│   │       ├── ReviewResults.jsx  # Full results display
│   │       ├── CategoryScores.jsx # Animated score bars
│   │       └── RoastCard.jsx      # Shareable card + download
│   └── package.json
└── database/
    └── schema.sql               # Supabase table definitions
```

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check + model info |
| `POST` | `/api/upload` | Upload image to Supabase Storage |
| `POST` | `/api/analyze/{design_id}` | Run AI analysis (`?mode=brutal\|constructive\|quick`) |
| `GET` | `/api/reviews/{review_id}` | Fetch a review by ID |
| `GET` | `/api/reviews/{review_id}/roast-card` | Download PNG roast card |
| `GET` | `/api/gallery` | Browse public gallery (`?limit=20&offset=0`) |

---

## Usage

1. Open `http://localhost:3000`
2. Select a mode — **Brutal**, **Constructive**, or **Quick**
3. Drag and drop (or click to select) a UI screenshot
4. Wait for the AI to roast your design
5. Share the roast card or browse the gallery

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `SUPABASE_URL` | Your Supabase project URL | — |
| `SUPABASE_ANON_KEY` | Supabase anon/public key | — |
| `SUPABASE_SERVICE_KEY` | Supabase service role key | — |
| `OLLAMA_URL` | Ollama API base URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | Vision model to use | `kimi-k2.5:cloud` |
| `MAX_FILE_SIZE_MB` | Max upload size in MB | `10` |

---

## License

MIT
