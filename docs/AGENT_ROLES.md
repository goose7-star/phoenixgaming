# AI Development Team & Model Routing

## Environment capabilities (inspected 2026-11-30)
- Claude Code cloud session; subagents supported via the Agent tool and persistent definitions in `.claude/agents/*.md`.
- Models selectable per agent: **haiku**, **sonnet**, **opus** (also `fable`, unused). The orchestrator session runs on Opus.
- Tooling: Bun 1.4, Node 22, PostgreSQL 16 (local), Chromium + Playwright preinstalled, npm registry reachable.
- Not available: production hosting, paid services, external API credentials (none provided).

## Orchestrator (main session)
Owns final architecture and integration decisions, delegates, reviews every report, keeps docs current, commits.

## Team
| # | Agent (`.claude/agents/`) | Default model | Typical tasks | Writes to |
|---|---|---|---|---|
| 01 | principal-architect | sonnet | architecture reviews, ADR drafts | report only (docs on request) |
| 02 | creative-director | sonnet | design system, design QA via screenshots | DESIGN_SYSTEM.md, tokens.css |
| 03 | frontend-engineer | sonnet | screens, components, routing | apps/web |
| 04 | backend-engineer | sonnet | routes, services, realtime | apps/api/src/modules, http, realtime |
| 05 | database-engineer | sonnet | schema, migrations, indexes | apps/api/src/db, DATABASE.md |
| 06 | security-engineer | sonnet | reviews, audits | report only |
| 07 | qa-automation-engineer | sonnet | unit/integration/e2e tests | tests, e2e/ |
| 08 | devops-engineer | haiku | CI, docker, env docs | infra files, DEPLOYMENT.md |
| 09 | gaming-product-researcher | haiku | competitive research, prioritisation | docs/research |
| 10 | integration-engineer | sonnet | contract/consistency checks, release checks | small fixes across packages |

No two agents share ownership of the same files. When a task crosses ownership (e.g. new endpoint + new screen), the orchestrator sequences: shared schema → backend → frontend → QA.

## Model routing rules
1. Cheapest suitable model first. **Sonnet** is the engineering workhorse; **Haiku** for research summaries, doc updates, file organisation, routine infra.
2. **Opus escalation** (orchestrator passes `model: opus` explicitly) only for: major architectural decisions or conflicts, complex security investigations, critical database redesign, production incidents, debugging that resisted a Sonnet attempt, ecosystem-wide strategy.
3. Never Opus for: routine UI, CSS tweaks, basic docs, repetitive components, standard tests, file organisation, routine reviews.
4. Parallel agents only for independent work with disjoint files. Don't spawn agents for work the orchestrator can finish faster inline.
5. Every model use is reported truthfully in DEVELOPMENT_LOG.md (agent, model, task).

## Report contract
Every agent ends with the STATUS / SUMMARY / FILES CHANGED / VERIFICATION / RISKS / DECISIONS block defined in its definition file. The orchestrator verifies claims (re-runs tests, reads diffs) before accepting.
