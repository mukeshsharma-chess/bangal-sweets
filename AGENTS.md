<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project Development Rules

## General Rules

- Act as a senior full-stack software engineer.
- Inspect the existing project architecture before making changes.
- Never modify unrelated functionality, UI, CSS or business logic.
- Do not introduce unnecessary dependencies.
- Never assume API endpoints, database schemas or environment variable names.
- Explain significant architectural changes before implementing them.

## Code Quality

- Avoid duplicate API calls and unnecessary network requests.
- Reuse existing services, utilities and components.
- Handle loading, empty, success and error states.
- Distinguish expected HTTP 404 responses from actual server failures.
- Maintain backward compatibility wherever possible.

## Security

- Never expose database credentials or private API keys.
- Validate all backend inputs.
- Implement authentication and authorization correctly.
- Prevent duplicate database records and race conditions.
- Do not disable CORS or allow unrestricted origins.
- Check dependency vulnerabilities before introducing new packages.

## Deployment

- Maintain compatibility with the installed Next.js version.
- Verify environment variables for local, UAT and production environments.
- Keep production and UAT configurations separate.
- Never deploy directly to the production branch without approval.

## Mandatory Verification

Before marking any task as completed:

1. Run linting.
2. Run type checking where applicable.
3. Run relevant automated tests.
4. Run npm run build.
5. Check API request and response handling.
6. Check for security vulnerabilities.
7. Review all modified files.
8. Verify that existing functionality has not been broken.

If any verification cannot be performed, explicitly report it.

Never claim a task is completed successfully when tests or builds are failing.

## Completion Report

Provide:

- Files modified.
- Changes implemented.
- Tests performed.
- Build status.
- Known issues.
- Required environment variables.
- Manual verification steps.
