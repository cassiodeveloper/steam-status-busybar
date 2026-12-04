# Validation evidence

## Publication preflight, 2026-12-04

The owner authorized source publication and a catalog PR after reviewing the animated arcade. The source repository is https://github.com/cassiodeveloper/steam-status-busybar and the dedicated catalog copy links to its public privacy policy. Earlier sections below retain their historical draft status; final submission source pinning and remote results are recorded in the catalog PR and GitHub workflow runs.

A fresh Windows npm ci, typecheck, 12 tests, bundle checks, package checks, dependency audit and direct busy-cli build passed. The audit found zero vulnerabilities. The source CI additionally reinstalls with scripts disabled before the direct CLI build on Ubuntu to exercise the catalog's no-custom-preparation path. GitHub's latest stable firmware release was reconfirmed as 1.5.1, matching the physical hardware observations below. No new firmware update or physical privacy/network-loss simulation is claimed.

Repository CI and release runs are available at https://github.com/cassiodeveloper/steam-status-busybar/actions. A successful source CI does not itself mean catalog approval or publication; those require the upstream pipeline and moderator review. Mandatory author terms apply to the requested submission. Optional contest participation remains unselected.

## Version 0.3.0 animated arcade, 2026-12-04

The front now uses original 16x16 arcade cabinet art and a 51-pixel adjacent game marquee. Two committed bicycle1 resources provide 24 live frames at 8 fps and one quiet frame. The framebuffer's animation signature and the matching firmware 1.5.1 header were checked before implementing an independent raw BGR encoder. No firmware code or stock art was copied into the app. Matching arcade menu icons were generated at 8x8 RGB and 11x11 grayscale.

Twelve automated tests pass, including the native resource structure, little-endian lengths/offsets, BGR pixels, deterministic source regeneration, loop seam and quiet artwork. The built-bundle simulation checks live/quiet resource selection, unchanged-art coalescing, a single polling timer, complete scrolling titles and Back cleanup. Typecheck, official bundled build, direct CLI build, package checks and dependency audit passed. Both animation files are present in the archive; the audit reports zero vulnerabilities.

The direct CLI package was installed and displayed on real stock firmware 1.5.1, with the default 128 KiB JS heap. A real capture matched an original live frame pixel for pixel. A bounded recording captured 24 physical front framebuffers with five distinct arcade positions while Online. The enlarged GIF preview was assembled from those captured pixels using their recorded timing. It is not a mockup, emulator output, synthetic game state or per-frame animation HTTP loop. The app itself delegates playback to firmware.

Hardware testing found that changing section/loop properties on an ended animation did not restart playback reliably. Separate live and quiet resource paths resolved this; subsequent hardware frames confirmed motion. The picture is decorative and does not claim that a game is running. The observed Steam response had Online presence with no usable game field, so the real screenshots show NO DATA.

The final build's native image was inspected before Back was sent through the physical device input API. A capture 61 seconds after Back showed the firmware menu with Start available; neither the app nor its animation had returned. The app was then reopened for the owner's visual review. No new network-loss/private-profile scenarios were induced physically. The resolved catalog description (3536 characters) and changelog both pass the official Markdown validator. The public source repository, final source SHA, public privacy-policy URL, Linux validation and remote CI remain pending; nothing was published and no PR was opened.

## Version 0.2.0 visual candidate, 2026-12-04

The front uses a compact 8x6 controller/presence header and a larger small-font game title across 70 pixels. Missing game data is shown as a static NO GAME DATA. Presence uses text as well as color. The rear uses a larger two-line title and reserves the right-hand firmware status rail. Long titles continue to scroll natively; no per-frame HTTP requests or animation timer were added. Architecture and lifecycle remain unchanged.

Clean npm ci, typecheck, 10 core tests, compiled-bundle simulation, package checks and dependency audit passed on Windows. The direct official busy-cli build also passed independently of npm's bundled build flags. Both direct and bundled builds use the locked Vite 8.4.1 dependency; audit found zero vulnerabilities. The direct build was installed and displayed on the physical bar with its unchanged 128 KiB heap.

Authenticated device checks reconfirmed firmware 1.5.1 and HTTP API 27.16.0. Real captures show Online and Game unavailable from the configured Steam profile, with NO GAME DATA on the front. No current game was fabricated for screenshots. Some intermediate captures showed another firmware screen; these were rejected and replaced with inspected SteamStatus captures. Only the final inspected app captures are used as the new catalog screenshots. README previews are nearest-neighbor enlargements of these captures.

Official catalog tooling at cc7eb63e02559ffd501e6745cbd4102d68cdf632 validated the resolved docs/CATALOG.md (3377 characters) and changelog Markdown. The draft manifest has ten passing checks and one expected failing full-SHA field. Source publication, a final full source SHA, public privacy-policy URL and remote CI remain pending. Docker's Linux engine was unavailable; Linux validation was not claimed. No firmware update, source publication, PR, contest entry or optional terms acceptance occurred. New hidden-profile/network-loss states were not induced on hardware; synthetic coverage remains identified below.

## Version 0.1.1: native title scrolling

Typecheck, official build, all 10 core tests, the compiled-bundle checks and package checks passed after this change. The bundle checks now verify a short title remains still and a long title reaches the firmware in full with a 57-pixel viewport, 600 pixels/minute scrolling, 1500 ms start delay and 2000 ms repeat delay. No JavaScript animation timer or per-frame request was added.

Version 0.1.1 was installed and launched on stock firmware 1.5.1. Two real front framebuffer captures (screenshots/front-scroll-1.png and front-scroll-2.png) show different positions of the current Game unavailable line while the presence label and controller icon stay identical. This is native scrolling of the actual returned display state, not a simulated game. The app was left running after this update. The original 0.1.0 validation follows.

Date: 2026-12-02. Local checks used Windows/PowerShell and Node.js 24.13.0. No firmware was modified.

## Automated core tests

`npm test`: 10 passing tests. These run the actual controller/model code with synthetic fixtures, deferred promises and a deterministic timer queue. Coverage includes:

- Back during pending settings, query and drawing; late completions cannot restore the screen or schedule polls.
- Deferred listener unbinding, timer cleanup and clear-after-draw ordering.
- Coalescing to the newest state while a draw is pending.
- Null/empty settings and failed drawing/network operations.
- Exponential backoff, manual-refresh cooldown, 429 Retry-After and authentication rejection.
- Private/missing profiles, absent/unknown presence and absent game fields.
- Accented, non-Latin, control-character and long game-title fallbacks.

## Compiled bundle simulation

`node scripts/check-bundle.mjs`: passed for the actual minified release bundle. It runs the entry script with mocked fetch/input/timers and synthetic profile data. It verifies successful layout/drawing, header authentication without a key in the URL, Back cleanup and suppression of a remote Steam query when Wi-Fi status returns after Back. This is a Node VM simulation, not an official emulator or hardware observation.

## Build and dependency checks

- Clean `npm ci`: passed, including the idempotent Windows CLI path fix.
- `npm run typecheck`: passed.
- Official `npm run build`: passed; app archive contains the correct app ID, entry script, metadata, settings and both icons.
- `npm audit --audit-level=low`: zero vulnerabilities at validation time.
- `npm ls vite`: one deduplicated Vite 8.4.1 used directly and by CLI 0.6.0.
- `node scripts/check-package.mjs`: native image dimensions, PNG 8-bit channels, empty configuration defaults, package structure, manifest size and firmware script-size limit passed.
- Lockfile includes Linux x64 and Windows optional native bindings. Linux CI is configured but has not been executed in this session. Docker was installed without a running engine; no Linux build success is claimed.

## Physical BUSY Bar observations

Authenticated read-only checks confirmed stock firmware 1.5.1 and HTTP API 27.16.0. The device's own OpenAPI definitions were consulted. The app was staged, installed and launched through those documented APIs.

- Empty configuration displayed Setup and Open settings on real front/rear screens, without crashing. The captures are screenshots/setup-front.png and screenshots/setup-back.png.
- The owner configured credentials directly through the local web UI. No real SteamID, key or token was copied to source or printed.
- With the public profile available, the app directly queried Steam over HTTPS and displayed Online and a current game (Call of Duty, with the unsupported trademark character rendered as `?`). This confirms the direct architecture for the tested account, not every privacy state.
- A later real Steam response showed Online with no usable game field. The app displayed Game unavailable instead of Not playing. The release captures screenshots/front-1.png and screenshots/back-1.png show that observed state, not synthetic data.
- Both minified and unminified builds displayed successfully in Apps mode using the default 128 KiB heap. Initial drawing failures while a BUSY work session was active were caused by priority interference (session 90 vs app 50); priority was not raised. The initial minifier suspicion was corrected after comparison.
- Start/OK and Back were sent through the physical device's input API. This tests real firmware input routing, not a human pressing the buttons.

After Back, a capture 75 seconds later showed the firmware's SteamStatus menu with Start available, not the app's display. The screen had not returned after a nominal polling interval. The app was left stopped after this test. Race timings inside requests/draws are established by automated tests; they were not instrumented on the hardware. Wi-Fi-loss, 429, authentication rejection, hidden profiles and exotic game titles were tested synthetically, not induced on the physical bar. No emulator session or remote catalog validator was run.

## Distribution status

The compiled app and allowlisted source archive are local deliverables. Public README, privacy policy, development notes, license, original pixel menu icons and a catalog manifest template are included. The template retains explicit repository/SHA placeholders because no public SteamStatus repository or source commit has been created. No publication or catalog PR was performed.
