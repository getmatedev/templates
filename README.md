# @getmate/templates

Template source repository for Mate project starters.

## Workspace Layout

- `templates/default`: canonical default Mate starter template.

## Artifact Contract

Releases publish template artifacts under `.release-assets/publish` and attach them to GitHub Releases.

- Artifact format: `template-<template-name>-v<template-version>.tar.gz`
- Checksum format: `template-<template-name>-v<template-version>.tar.gz.sha256`
- Index file: `manifest.json`

`manifest.json` contains one entry per template:

```json
{
  "generatedAt": "2026-05-25T00:00:00.000Z",
  "templates": [
    {
      "template": "default",
      "version": "0.1.0",
      "file": "template-default-v0.1.0.tar.gz",
      "sha256": "<checksum>",
      "mateVersionRange": ">=0.7.0 <1.0.0"
    }
  ]
}
```

## Compatibility Policy

- `template.json` in each template directory is the source of truth for `version` and `mateVersionRange`.
- Renovate updates `@getmate/mate` in `templates/**/package.json`.
- Renovate PRs trigger compatibility E2E checks.
- The `default` template must pass build and Playwright counter interaction (`Clicks: 0 -> Clicks: 1`) before merge.

## Development

```bash
bun install
bun run test
bun run test:compat
```
