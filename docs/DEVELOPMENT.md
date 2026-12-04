# Development and validation

Use Node.js 24 in PowerShell on Windows. The scaffold's .nvmrc was aligned with the verified Node 24.13.0 installation. Use npm and commit package-lock.json.

```sh
npm ci
npm run typecheck
npm test
npm audit --audit-level=low
npm run build
node scripts/check-bundle.mjs
node scripts/check-package.mjs
node scripts/package-source.mjs
```

Tooling selected after npm registry checks: @busy-app/cli 0.6.0 (current stable CLI), @busy-app/busy-lib 0.21.1 (official template-compatible API), TypeScript 6.0.x, and Vite 8.4.1. busy-lib 1.0.1 exists but uses a changed API; this MVP intentionally stays with the template's documented client. The lockfile pins exact installed versions.

## Required build workarounds

The CLI pins Vite 8.1.4 internally. Both the direct Vite and the CLI's dependency use 8.4.1 through package.json overrides. Updating only the direct dependency is insufficient. Verify with `npm ls vite` and `npm audit`.

CLI 0.6.0 still emits unescaped Windows font-map import paths. scripts/fix-busy-cli.mjs idempotently applies JSON.stringify to that generated path after installation. This patches build tooling only, never firmware. Keep the patch while this CLI version is used.

Font-map discovery scans src, not shared. The screen module lives in src so tiny, small and large font metrics are included. These are used to measure both displays and preserve complete scrolling titles.

The minified Vite 8.4.1 bundle was validated on firmware 1.5.1 with the default 128 KiB heap. An earlier drawing failure was initially attributed to minification, but an A/B test in Apps mode showed both builds working. The real interference was the active BUSY session's priority 90, which blocks the app's priority 50. Keep the default priority and switch to Apps for testing. The busy-lib error path can report Expected a function instead of a useful HTTP conflict on this runtime; app errors are therefore logged generically. The CLI's inlineDynamicImports deprecation warning is non-fatal.

## Tests and hardware

Core tests transpile the actual TypeScript modules and inject a deterministic clock, deferred queries and draws. Synthetic credentials are all zeros and never authenticate. They cover exit races, coalescing, invalid configuration, privacy/absent fields, network failure, backoff, rate limits and Unicode fallback. These are simulations, not hardware observations.

The official package uses localhost; never set a remote build address. To capture the physical device, provide BUSY_BAR_TOKEN as a process environment variable through your private local tooling and run `node scripts/capture-screens.mjs <device-url>`. Never put the token into command arguments or source. The helper decodes the observed firmware framebuffer formats and writes 8-bit RGBA PNGs. Capture the front/rear only once the intended state is visible, then inspect both PNGs. Do not publish loading screens or another app as SteamStatus screenshots. Capture may include game activity; review before sharing.

Regenerate original menu icons with `node scripts/generate-icons.mjs`. No image generation service or third-party game artwork is used.

## Native arcade artwork

Regenerate the committed animation assets with `node scripts/generate-arcade.mjs`. The independent encoder writes raw full-frame BGR bicycle1 files according to the official firmware 1.5.1 format header. There are 24 live 16x16 frames at 8 fps and one quiet frame. Assets are included in source, so the catalog's direct busy-cli build does not depend on running this script.

Use separate arcade-live.anim and arcade-quiet.anim paths when switching playback modes. On the tested firmware, replacing only the section/loop properties of an already-ended animation retained the quiet frame. Changing the resource path reloaded it correctly. Stable element IDs still avoid resending the artwork while its state is unchanged.

The arcade is decorative and reacts to reported presence, not a game-specific animation or invented progress. Native playback and text scrolling add no JavaScript timers. Back clears the native animation together with the app's elements.

The development helper `node scripts/record-front.mjs <device-url>` records a bounded set of 24 actual framebuffer captures using the private BUSY_BAR_TOKEN environment variable. This is diagnostic capture traffic, not the app's animation implementation. It rejects frames whose arcade pixels do not match the app's original artwork. The enlarged GIF preview was assembled from real captures with their recorded timing; the catalog still references only native PNG screenshots.

## Clean installs and portability

The lockfile contains Linux x64 and Windows optional native bindings. A clean `npm ci` must pass before packaging. The included CI runs npm ci, typecheck, tests, audit and build on Ubuntu; local Windows success alone is not proof of CI success. A Linux execution is pending unless explicitly recorded in VALIDATION.md. The source archive uses an explicit allowlist and contains no node_modules, dist, personal configuration or credentials.

