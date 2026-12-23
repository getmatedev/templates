# Contributing

Contributions to this repository and its starter source are provided under MIT.
Keep the license notice in packaged starter source; dependencies retain their own licenses.

## Development

Use Bun 1.3.13 or newer and Node.js 22.

```bash
bun install
bun run test
bun run test:compat
```

`test` validates the template manifest and required files. `test:compat` also
exercises the application with Playwright; see the compatibility workflow for the
selected Mate package version. Record that version when reporting a failure.

`templates/default/template.json` owns template identity, version, compatibility,
and required files. Update the template version when releasing changed starter
contents. Release archives include the license, documentation, and application
source, with a matching checksum and manifest entry.

## Changes and reports

- Keep changes focused and verify the generated counter interaction.
- Document changes to the template contract and supported Mate versions.
- Report the exact template/Mate versions, OS/architecture, commands, and output.
- Link compiler defects to [Mate issues](https://github.com/getmatedev/mate/issues).
- Use conventional PR titles and include a summary and test plan.

Source opening and release-branch readiness are tracked in
[templates#2](https://github.com/getmatedev/templates/issues/2).
