# AI Resume Builder — Build Track

**KodNest Premium Build System** — Project 3

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and navigate to `/rb/01-problem`.

## Routes

| Route | Description |
|-------|-------------|
| `/rb/01-problem` | Step 1 — Problem |
| `/rb/02-market` | Step 2 — Market |
| `/rb/03-architecture` | Step 3 — Architecture |
| `/rb/04-hld` | Step 4 — HLD |
| `/rb/05-lld` | Step 5 — LLD |
| `/rb/06-build` | Step 6 — Build |
| `/rb/07-test` | Step 7 — Test |
| `/rb/08-ship` | Step 8 — Ship |
| `/rb/proof` | Proof & Submit |

## Layout

- **Top bar**: Brand (left), Step indicator (center), Status badge (right)
- **Context header**: Current step label
- **Main workspace**: 70% — step content
- **Build panel**: 30% — Lovable textarea, Copy, Build in Lovable, It Worked / Error / Add Screenshot
- **Proof footer**: Link to Proof page

## Flow

- No skipping steps — must complete each step (artifact + "It Worked") before advancing
- Next button disabled until artifact is uploaded and marked "It Worked"
- Artifacts stored in `localStorage` under `rb_step_X_artifact`
- Proof page: 8-step status, Lovable/GitHub/Deploy links, Copy Final Submission
