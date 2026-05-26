# Templates Monorepo Release E2E Checklist

## Git Setup
- [x] F0. Create feature branch `feature/templates-monorepo-release-e2e` before starting implementation
  - Commits: n/a (branch created, no commit required)
- [x] F0.1 Commit this checklist as baseline with traceability footers (`Feature: templates-monorepo-release-e2e`, `Checklist: F0.1`)
  - Commits: bf16bca

## Scope
- [x] F1. Bootstrap Bun monorepo structure and add `templates/default` as canonical starter
  - Commits: 2f813d0
- [x] F2. Define template metadata contract (`template.json`) and validation script
  - Commits: 5a51d1f

## Release Pipeline
- [x] F3. Add semantic-release configuration to publish per-template versioned assets
  - Commits: c55e112
- [x] F4. Generate `manifest.json` and `sha256` checksums for release artifacts
  - Commits: e6b8b95

## Renovate + Compatibility
- [x] F5. Configure Renovate to bump `@getmate/mate` and open PRs
  - Commits: 7cce2e9
- [x] F6. Add compatibility workflow triggered by Renovate dependency updates
  - Commits: ad43b22
- [x] F7. Implement Playwright E2E for `default` template counter interaction
  - Commits: ad43b22, 15d57b3, 0cd1515, a130da3

## Documentation
- [x] F8. Document artifact contract, manifest schema, and compatibility policy
  - Commits: 2ff41ac

## Completion
- [x] F9. Run final validation and close checklist
  - Commits: 2cb673c
  - Validation: `bun run test` and `bun run test:playwright` passed.
- [x] F10. Prepare PR with governance rules
  - Commits: 91727fa, be82214
  - PR: https://github.com/getmatedev/templates/pull/1

## Progress Log
- 2026-05-25 — F0 — n/a — Created branch `feature/templates-monorepo-release-e2e` from `main`.
- 2026-05-25 — F0.1 — bf16bca — Baseline checklist committed with traceability footers.
- 2026-05-25 — F1 — 2f813d0 — Bootstrapped Bun monorepo root and copied current Mate starter into `templates/default`.
- 2026-05-25 — F2 — 5a51d1f — Added `template.json` contract and validation script to enforce required metadata/files.
- 2026-05-25 — F3 — c55e112 — Added semantic-release config and GitHub release workflow foundation.
- 2026-05-25 — F4 — e6b8b95 — Added artifact packaging script to emit per-template tarballs, `manifest.json`, and checksum files.
- 2026-05-25 — F5 — 7cce2e9 — Added Renovate configuration to update `@getmate/mate` inside template package manifests.
- 2026-05-25 — F6/F7 — ad43b22 — Added Renovate-triggered compatibility workflow and Playwright test that validates `default` counter increment behavior.
- 2026-05-25 — F7 — 15d57b3 — Stabilized Playwright counter E2E by selecting an available port and running preview with `--strictPort`.
- 2026-05-25 — F8 — 2ff41ac — Documented artifact naming, manifest schema, and compatibility policy in repository README.
- 2026-05-25 — F9 — 2cb673c — Final validation passed for template contract and Playwright compatibility suite.
- 2026-05-25 — F10 — pending — Attempted `gh pr create` but remote had no `main` branch yet (`Head sha can't be blank`, `Base ref must be a branch`).
- 2026-05-25 — F7 — 0cd1515 — Removed `@getmate/mate` from template package and installed it externally during compatibility E2E.
- 2026-05-25 — F7 — a130da3 — Converted `default` template to Mate-only entry by removing `src/main.ts` and using `/src/app.mate` directly in `index.html`.
- 2026-05-25 — F10 — 91727fa, be82214 — Created remote `main` branch, opened PR #1, and closed checklist traceability.

## Notes
- Keep exactly one `[~]` item active while implementing.
- For each `[x]` item, add a `Commits:` line under the item.
