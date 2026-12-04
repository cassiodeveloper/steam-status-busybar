# Catalog submission

Source repository: https://github.com/cassiodeveloper/steam-status-busybar

Application: app.cassio.steamstatus, version 0.3.0. The source stays in this independent repository. A catalog PR must change only applications/app.cassio.steamstatus/manifest.yml.

## Validation and source pinning

1. Run npm ci, typecheck, tests, audit, the bundled build, bundle/package checks and direct busy-cli build. The repository's Ubuntu CI performs these checks independently of local Windows testing.
2. Read current CONTRIBUTING.md, TERMS.md and AGENTS.md in the official catalog. Do not select optional contest participation without specific authorization.
3. Review the committed source, history and screenshots for credentials. Keep exactly one supported lockfile and LICENSE. The default configuration must stay empty.
4. Publish the source commit and wait for its CI. Check the public privacy-policy link in docs/CATALOG.md.
5. Run node scripts/prepare-catalog.mjs with the complete 40-character published source SHA. The generated manifest defaults to artifacts/catalog/manifest.yml; the template intentionally contains a source-SHA placeholder because a commit cannot contain its own SHA.
6. Copy only that final manifest into a fresh catalog branch. Run python -X utf8 -m tools.validate_manifest applications/app.cassio.steamstatus/manifest.yml from the official catalog checkout.
7. Using the official catalog Python dependencies, run python -X utf8 scripts/check-catalog.py PATH_TO_OFFICIAL_CATALOG_CHECKOUT PATH_TO_FINAL_MANIFEST from this source checkout. This calls tools.check_markdown.validate_markdown for the resolved description and inline changelog. Manifest validation alone does not validate Markdown, source build or package execution.
8. Fill the current PR template using evidence for the pinned commit. State AI assistance and distinguish physical hardware observations, simulations, local checks and remote CI. Inspect the new workflow run and bot feedback after submission; fix actual failures. A fork workflow awaiting maintainer authorization is a separate external dependency.

## Hardware and screenshots

The 0.3.0 arcade build was validated on physical stock firmware 1.5.1 / API 27.16.0 with the default 128 KiB JS heap. GitHub's latest stable firmware release was reconfirmed as 1.5.1 at publication preflight on 2026-12-04. No firmware changes were made.

Front PNGs are 72x16, rear PNGs 160x80, with 8-bit channels. Original menu icons are 8x8 RGB and 11x11 grayscale. The GIF and enlarged PNGs are review/README previews only and must never be referenced as native catalog screenshots. See docs/VALIDATION.md for scenario coverage.

## Publication boundaries

A GitHub source release makes the installable package available directly. Catalog availability additionally requires successful upstream checks and moderator approval/merge. Do not describe a submitted PR as approved or published before those events are confirmed. Keep the approved source commit publicly available. Do not create recurring PR monitoring.
