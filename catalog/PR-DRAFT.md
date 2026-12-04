# Author checklist

- [ ] I've read the [terms for authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and my app follows them
- [ ] I'm the author of the app or have write access to its repository
- [ ] The app builds with busy-cli build, and its lock file is committed
- [ ] The manifest follows the Catalog manifest format
- [ ] I've tested the app on a BUSY Bar running the latest release firmware or using the official BUSY Bar Emulator
- [ ] All screenshots were captured from a BUSY Bar or the official BUSY Bar Emulator
- [ ] (optional) My app takes part in the BUSY JS Apps Contest, and I accept the contest rules

# AI usage

Fully AI-generated: an AI coding assistant produced the app code, original pixel artwork, tests and documentation under the author's direction. The owner entered Steam credentials privately on the device. The app directly queries the official Steam Web API, normalizes optional profile data, delegates drawing/animation to firmware and releases its listeners/timers on Back.

# App behavior and requirements

SteamStatus shows one owner's Steam presence and current game when available. It runs on stock BUSY Bar firmware without a companion. Requires Wi-Fi internet access, a personal Steam Web API user key and a string SteamID64. Privacy settings, invisible mode and API availability affect the returned data. Missing fields are not treated as offline or not playing. Its original 16x16 arcade animation and long-title scrolling are native firmware elements.

# Validation

Use the evidence for the actual pinned source commit when completing the checklist and this section. Physical hardware observations used stock firmware 1.5.1 / API 27.16.0 and native framebuffer screenshots. The hardware input API was used to test Back, with no screen restoration after a nominal polling interval. The tests cover query/draw exit races, coalescing, invalid configuration, privacy/absent fields, network failure, backoff and native animation structure. Hidden-profile and network-loss scenarios are simulations, not physical observations. See docs/VALIDATION.md and the source repository's CI.

This file is a reusable template. Complete only evidence-backed declarations for the final commit. Optional contest terms remain unselected.
