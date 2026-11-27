# Prelegal

A workspace for Spanish companies to generate editable Spanish-law business
documents from reviewed templates. The first release covers:

- Acuerdo de confidencialidad mutuo (NDA bilateral)
- Acuerdo de confidencialidad unilateral (NDA)
- Acuerdo de piloto de software B2B
- Acuerdo de encargo de tratamiento de datos personales (art. 28 RGPD)

The AI assistant interviews the user on the left. The document builds on the
right from the selected template and confirmed answers.

## Core principle

The model never writes legal text. It only extracts answers, asks follow-ups and
flags ambiguity. Template selection, clause selection and rendering are
deterministic and live in the document layer. This keeps output reproducible,
testable and reviewable.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Zod at system boundaries
- SQLite through Node's built-in `node:sqlite`
- `docx` for Word export
- Vitest for domain rules and integration tests
- Playwright for the browser flow (optional locally)

## Getting started

```bash
npm install
cp .env.example .env.local   # optional
npm run dev
```

Open <http://localhost:3000>.

The database is created automatically at `.data/prelegal.sqlite`.

### Optional LLM extraction

Without configuration the interview uses a deterministic interpreter. To let a
model interpret free-text answers, point the app at any OpenAI-compatible
endpoint:

```bash
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=...
LLM_MODEL=gpt-4.1-mini
```

The model only returns a structured value for the current question. It never
writes clauses or legal text.

## Scripts

| Script               | Purpose                                         |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | Start the development server                    |
| `npm run build`      | Production build                                |
| `npm start`          | Start the production server                     |
| `npm test`           | Run domain and integration tests                |
| `npm run test:e2e`   | Run the Playwright flow (see note below)        |
| `npm run smoke`      | Exercise the full flow against a running server |
| `npm run typecheck`  | TypeScript check                                |
| `npm run lint`       | Biome check                                     |
| `npm run checkpoint` | Create a git checkpoint (see note below)        |

### Browser tests

`npm run test:e2e` needs Chromium and its system libraries
(`npx playwright install --with-deps chromium`, which usually requires root).
Where those libraries are unavailable, run `npm run dev` in one terminal and
`npm run smoke` in another: it drives every template through the HTTP API,
checks the rendered page and downloads the DOCX.

## Architecture

```
src/
  app/                    routes and route handlers
  components/             two-pane workspace and document preview
  conversation/           interview service, answer interpretation, chat state
  document/               templates, clauses, questions, rules, rendering
  db/                     SQLite schema and draft repository
  export/                 DOCX renderer
  server/                 application service used by pages and routes
tests/                    domain, conversation, persistence and export tests
```

The document layer owns:

- `TemplateVersion`: immutable template metadata, questions and clauses.
- `InterviewEngine`: next applicable question and progress.
- `ClauseSelector`: answers to clauses, including conditional clauses.
- `Draft`: answer validation, revision tracking and dependent answers. When an
  answer changes, answers that no longer apply or no longer validate (for
  example a pilot end date before the new start date) are dropped and asked
  again.
- `renderDocument`: confirmed answers to a serializable document AST.

The conversation layer owns:

- `InterviewService`: message handling, confirmations and follow-ups. Critical,
  low-confidence and model-interpreted values are only proposed; they reach the
  draft once the user confirms them. Earlier answers can be changed from the
  «Respuestas» list.
- `interpretAnswer`: deterministic parsing plus optional model fallback.

The UI never decides which clause to show. It renders the AST returned by the
server.

## Templates and legal review

Templates are TypeScript modules in `src/document/templates/`. Each declares its
source, version, reuse terms and legal review status. A provenance test fails if
a template lacks source, reuse terms or review metadata.

All bundled templates are currently `pending` legal review. The UI shows a
warning and the generated Word file carries a draft notice. **Do not use these
templates in production until a Spanish lawyer has reviewed the template and
its questionnaire rules.**

Open points for counsel (v1.1.0):

- DPA: the 15-day notice for subprocessor changes; safeguards for special
  categories of data; whether "other" transfer safeguards should name a specific
  art. 46 RGPD instrument or attach SCC modules; how detailed the controller's
  obligations and rights should be.
- NDAs: whether to add a penalty or liquidated-damages clause; whether the
  12-month non-solicitation limit is enforceable.
- Software pilot: carve-outs from the liability cap (confidentiality, IP, data
  protection); the scope of «dolo o negligencia grave»; whether "unlimited"
  liability should still exclude indirect damages; competition-law review of the
  exclusivity clause.

## Persistence

Drafts are stored in SQLite with an append-only revision table. Every answer,
confirmation or correction writes a revision. The schema is intentionally small:
`drafts` and `draft_revisions`.

When a template version changes, drafts started on an older version are moved
to the current version the next time they are opened. Compatible answers are
kept, the rest are asked again, and the chat records the upgrade.

For a multi-user deployment, replace the local SQLite file with a managed
Postgres instance and add authentication and organisation scoping.

## Note on git

This environment does not ship the `git` binary. `npm run checkpoint` uses
`isomorphic-git` to create standard git commits in the project directory, so the
history can be opened later with regular git tooling.
