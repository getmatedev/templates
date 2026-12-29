# @getmate/templates

Template source repository for Mate project starters.

Repository and starter source are licensed under [MIT](LICENSE). The distributed
starter carries its own `LICENSE` so generated applications retain the source
license notice.

## Workspace Layout

- `templates/default`: canonical default Mate starter template.

The Mate CLI initially ships a versioned copy of this source. Changes belong here
first and are synchronized into the CLI with provenance and drift checks. Track
public-alpha readiness in [the coordinator](https://github.com/getmatedev/mate/issues/102).

## Latest-channel compatibility

The default starter's `>=0.9.0-beta.2 <1.0.0` range includes normal Mate `0.9.0`
releases as well as the admitted beta line. To validate the canonical source with
the exact latest-channel release, override the historical tested-version default:

```bash
bun install --frozen-lockfile
MATE_VERSION=0.9.0 bun run test
MATE_VERSION=0.9.0 bun run test:compat
```

The compatibility workflow also accepts `mate_version=0.9.0` on manual dispatch.
Record the exact source revision and run results in
[the stable-publication rollout](https://github.com/getmatedev/mate/issues/129).
Published starter 0.1.1 archives retain their original manifest and provenance;
additional compatibility evidence does not rewrite existing release assets.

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
      "version": "0.1.1",
      "file": "template-default-v0.1.1.tar.gz",
      "sha256": "<checksum>",
      "mateVersionRange": ">=0.9.0-beta.2 <1.0.0",
      "testedMateVersion": "0.9.0-beta.2",
      "revision": "<source-commit>"
    }
  ]
}
```

## Compatibility Policy

- `template.json` owns the template `version`, `mateVersionRange`, and exact `testedMateVersion` used by default in compatibility tests.
- Validation rejects a tested or requested Mate version outside the declared range, including prereleases not explicitly admitted by that range.
- Renovate updates `@getmate/mate` in `templates/**/package.json`.
- All PRs and pushes to `main` trigger compatibility E2E checks using an exact Mate version.
- The `default` template must pass build and Playwright counter interaction (`Clicks: 0 -> Clicks: 1`) before merge.
- Releases follow a successful compatibility run on `main`.
- Archives are generated from committed starter files, excluding local dependency installations and build output. The release manifest records the exact source revision.
- Commit starter changes before preparing release artifacts; uncommitted starter contents are rejected.

## Development

```bash
bun install
bun run test
bun run test:compat
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the compatibility workflow and report
starter problems using [the bug template](https://github.com/getmatedev/templates/issues/new/choose).
