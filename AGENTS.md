<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project documentation

Before making product or implementation changes, read the relevant project docs:

- [Client Work Log MVP Product Spec](docs/Client%20Work%20Log%20MVP%20Product%20Spec.md) defines the users, MVP goals and scope, expected workflows, report contents, and quality requirements.
- [Client Work Log UI and API Design](docs/Client%20Work%20Log%20UI%20and%20API%20Design.md) describes the screens, UI behavior, architecture, data model, API, and proposed technology choices.

These are draft v0.1 documents. Check them out before starting related work, and use them to preserve the intended product behavior—especially fast work logging, private notes excluded from reports, and in-progress work included in reports. Keep changes within the MVP scope. If the documents conflict or an implementation decision would materially change the documented product, call out the discrepancy rather than silently choosing a direction.

## Source and test layout

Use Tailwind utilities for layout, responsive styling and states. Reuse shadcn/ui primitives in `src/components/ui`. Keep `globals.css` limited to Tailwind setup, theme tokens and global defaults.

Keep routing in `src/app`, UI in `src/components`, React hooks in `src/hooks`, and browser utilities in `src/lib`. Put shared validation in `src/schemas`. Create folders as needed.
Keep server infrastructure in `src/server/lib` and business logic in `src/server/modules/<feature>`. Use feature-prefixed service and repository files with public exports in `index.ts`. Browser code must never import server code.
Keep tests and test support files under the repository-level `tests/` directory. Mirror source paths under `tests/unit/`, use `tests/integration/` for integration tests and reserve `tests/e2e/` for browser flows. Run `npm test` separately from the application build.
