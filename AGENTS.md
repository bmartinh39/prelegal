# AGENTS.md

## Product goal

Build an app that helps companies in Spain generate editable Spanish-law
business documents from reviewed templates. The first release covers unilateral
and mutual NDAs, B2B software pilot agreements, and GDPR data processing agreements.

Use a two-pane workspace. The AI assistant on the left asks questions and follows
up on missing or ambiguous answers. The document on the right updates as the user
answers. Generate the draft from the selected template and confirmed answers.

Track each template’s source, version, reuse terms, and legal review status.
Use OEPM models and EU Article 28 clauses as references. Verify reuse rights
before bundling third-party text. Have Spanish counsel review templates and
questionnaire rules before release.

## Engineering

-  Keep the architecture lean. Separate the UI, AI conversation, document rules,
   and rendering. Keep template and clause selection in the document layer.
-  Apply OOP to clarify ownership and enforce business rules. Use composition
   and plain functions for simple transformations.
-  Use clear, domain-specific names and straightforward control flow. Keep code
   readable and avoid unnecessary layers.
-  Use platform features and existing libraries first. Add dependencies only
   when they solve a concrete problem.
-  Validate inputs at system boundaries. Avoid redundant checks, speculative
   fallbacks, and error handling for failures the app cannot recover from.
-  Test critical document rules, conditional clauses, and one flow from answering
   a question to updating the draft. Add focused regression tests for bugs.
   Avoid duplicate coverage and tests for trivial implementation details.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
