# SysMap

SysMap is an open-source CLI that reads a project's code and config and produces a one-page system design overview: which services exist, how they connect, and which connections are broken.

It serves two jobs with one map:
- **Onboarding:** new contributors understand the system in minutes.
- **Debugging:** developers catch broken connections (missing routes, missing env vars, orphaned queues) before they ship.

## Core principles

- **Never guess connections.** Every arrow on the map must be backed by real code or config (file + line). If a connection can't be confirmed, mark it `unknown` and show it as a dotted line.
- **Parsing first, AI optional.** Detection and matching are plain static analysis. AI may only write short descriptions, never invent connections.
- **One page, not a wiki.** The output is a high-level overview, not per-file documentation.
- **Fast and local.** No account, API key or deployment needed. A typical project should scan in under 10 seconds.
- **High-confidence checks only.** False alarms destroy trust; prefer missing a problem over reporting a wrong one.

## Stack

- TypeScript, Node.js, ES modules (`"type": "module"`, `NodeNext`)
- CLI: `commander`
- YAML parsing: `yaml`
- Dev runner: `tsx`
- Source in `src/`, build output in `dist/`

## Commands

- `npm run dev -- scan <path>`: run the CLI from source
- `npm run build`: compile to `dist/`
- CLI entry point: `src/cli.ts` (published command: `sysmap`, npm package: `sysmap-cli`)

## Architecture (pipeline)

1. **Find the pieces:** parse `docker-compose.yml` for services, ports, environment variables, `depends_on`.
2. **Find what each service offers:** scan code for API routes and queue listeners.
3. **Find what each service calls:** scan for outgoing `fetch`/`axios` calls, database clients, queue publishers.
4. **Match them up:** connect calls to the routes/services they target; flag anything with no match.
5. **Label (optional):** AI writes one-line descriptions only.
6. **Output:** one HTML page with a Mermaid diagram, service list and problems found. Also save the map as `system-map.yaml` so future features (CI diffs, reverse mode) can read it.

Language/framework support is added as separate scanner modules (plugins), each with a clear interface, so contributors can add new stacks independently.

## First version scope

- TypeScript projects using Express or Next.js, with a Docker Compose file
- Checks: calls to routes that don't exist, env vars read but never set
- Test fixtures live in `fixtures/` (start with `fixtures/voting-app`, based on dockersamples/example-voting-app)

## Out of scope for now

- Monitoring live traffic (runtime tools already do this)
- Per-function documentation
- Languages beyond TypeScript (later, as plugins)
- Multi-repo scanning (later)
- Explaining *why* the system was designed a certain way

## Conventions

- Keep modules small and pure where possible; parsing functions take input and return data, with no printing.
- Every detected connection carries its evidence: `{ file, line }`.
- Add a fixture and a test for each new scanner or check.
- Use plain, clear names; avoid clever abstractions until they're needed.