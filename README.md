# SteamStatus for BUSY Bar

Your Steam presence and current game, on your desk. A standalone JavaScript app for stock BUSY Bar firmware: **no companion, and no computer needs to stay on**. The bar needs Wi-Fi internet access. This project is independent of M.A.R.I.A and BambuStatus and is not affiliated with or endorsed by Valve, Steam, BUSY or Flipper FZCO.

![Animated front preview recorded from real hardware](screenshots/front-live@8x.gif)
![Enlarged actual rear display](screenshots/back-1@3x.png)

The animated preview uses real framebuffer captures and their recorded timing, enlarged with nearest-neighbor scaling. The catalog uses separate native-resolution PNGs, not this GIF or enlarged previews. See [validation](docs/VALIDATION.md).

## Requirements

- BUSY Bar with HTTP API 27.16.0 or later. Tested with stock firmware 1.5.1; no firmware changes.
- Wi-Fi internet access to `api.steampowered.com` over HTTPS.
- Your own 17-digit SteamID64 and personal [Steam Web API user key](https://steamcommunity.com/dev/apikey). Accept Valve's [API terms](https://steamcommunity.com/dev/apiterms). Never use a publisher key or someone else's key.
- A public profile is necessary for the presence shown by this MVP. Public Game details and a game not marked private are necessary for visible game activity. They do not guarantee that every field is returned.
- To build: Node.js 24 and npm. Node 26 is not supported by the BUSY tooling.

## Installation

From this source folder (PowerShell, macOS or Linux):

```sh
npm ci
npm run typecheck
npm test
npm run build
```

The build produces `dist/app.cassio.steamstatus.tgz`. Connect the bar by USB, then:

```sh
npm run app:install
npm run app:run
```

You can also download the installable `.tgz` from [GitHub Releases](https://github.com/cassiodeveloper/steam-status-busybar/releases) and upload it through the bar's local web interface, Apps section. Catalog distribution is a separate moderated submission. Wi-Fi access to the local interface requires the device password/API authentication. USB uses the standard local address documented by BUSY. Never build with `--addr`: an installed app must use `localhost` for the device API.

Select **Apps mode** before running. An active BUSY/CUSTOM session has higher display priority and can hide the app; SteamStatus intentionally keeps the normal priority 50.

## Configuration

1. Open the bar's local web interface and find Apps → SteamStatus → settings.
2. Set **Personal Steam Web API key** to your own 32-character hexadecimal user key. Do not include surrounding quotes or a URL.
3. Set **Your SteamID64** to your own 17-digit numeric account identifier, as text. A vanity username is not a SteamID64. Steam's Account details page shows your Steam ID; a numeric profile URL also contains it. The app does not resolve vanity names.
4. Save, exit the app and reopen it. Settings are read only at startup.
5. In Steam, check Edit profile → Privacy settings. Decide whether you want Profile and Game details public. The app does not bypass privacy settings; do not make information public unless you want to share it.

Defaults are empty and make no Steam requests. Configure credentials only on your own bar; never put them in the source, screenshots, issue reports, shell history or published archives.

## Controls

| Button | Action |
|---|---|
| Back (short) | Exit and clear the app's display |
| Start / OK (short) | Request refresh, respecting the cooldown; remaining wait appears on the rear |
| Back (long) | Firmware's force-quit action |

Polling runs 60 seconds **after the previous request completes**. Manual refresh respects that interval. Failures back off to 60, 120, 240, 480, then 900 seconds, and HTTP 429 honors a longer Retry-After. Authentication rejection stops polling until you restart after fixing settings. A disconnected Wi-Fi state suppresses the remote request. This is intentionally a small status display, not a real-time Steam client.

## Display states

| State | Meaning / next step |
|---|---|
| Loading | Reading local settings |
| Setup | Missing or incorrectly formatted configuration; configure and restart |
| Refreshing | Fetching current data; the old game line is provisional |
| Online / Busy / Away / Snooze / Trade / Play | Steam's reported presence |
| Offline* | Steam reports offline; invisible mode cannot be distinguished |
| Unavailable | Private/non-public profile, missing profile, or absent/unknown presence |
| Game unavailable | No usable game field; may be privacy, invisibility, no activity, or unavailable data |
| Check key | Steam rejected authentication; fix the user key and restart |
| No data / Try again | Wi-Fi, network, invalid response, rate limit or service failure; wait, then refresh |

An absent field is never interpreted as offline or not playing. A returned game name is displayed independently of presence. No rich-presence text, library, friends, achievements, progress or statistics are fetched.

Front: an original 16x16 mini arcade beside a presence label and game title. Its decorative CRT animation plays natively at 8 fps for Online, Busy, Trade and Play presence; other states use quiet artwork. Animation does not imply a game is running. Titles scroll natively only when wider than 51 pixels, at 10 pixels/second after a 1.5-second pause, with 2 seconds between cycles. Short titles remain still. Missing game data reads NO DATA; hidden profile data reads PRIVATE. Rear: a compact header, larger game title over two lines, a note and controls. Long remaining title text scrolls natively within 140 pixels, leaving the firmware status rail clear. Common Latin accents are transliterated; unsupported characters become `?`. Input is bounded to 256 code units. Original pixel icons are included for both menus.

## Troubleshooting / FAQ

- **The app still says Setup:** confirm the key format and numeric SteamID64, save, then restart. Start/OK does not reload settings.
- **I am playing but no game appears:** check Steam's separate Game details privacy and per-game private setting. A key does not grant access to private profile data, even for its owner. The API may omit fields; the app makes no claim that you are not playing.
- **It says Offline while my client is running:** invisible mode is indistinguishable from offline in this view.
- **No data:** confirm Wi-Fi internet access, allow HTTPS to Steam and wait for backoff. Do not disable TLS validation. A valid-looking but rejected key produces Check key; other service failures remain No data.
- **An update seems slow:** polling is deliberately conservative, and Steam data may lag. Requests are not pushed from the desktop.
- **I exited but a request was pending:** the screen is cleared after an in-flight draw settles. Pending network operations may take time to settle before the embedded runtime releases the process; their results cannot redraw or schedule another poll.
- **Build fails on Windows:** run in PowerShell with Node 24 and `npm ci`; see [development](docs/DEVELOPMENT.md). Do not use the unrelated npm package named `busy-cli`.

## Privacy and security

See the [privacy policy](docs/PRIVACY.md). Each installation uses its owner's key. No shared key, analytics, cloud bridge or author-operated server exists. Credentials remain in the firmware-managed settings; these settings are not an encrypted vault. Protect physical access and the local web interface. Steam requests use a fixed HTTPS origin and the documented `x-webapi-key` header. The app uses the firmware's standard TLS handling without certificate bypasses. Profile responses are processed in volatile memory and never persisted or logged. Displayed game activity is visible to people near the bar.

## Development and validation

See [architecture and official sources](docs/INTEGRATION.md), [development](docs/DEVELOPMENT.md), [test evidence](docs/VALIDATION.md) and [catalog preparation](catalog/SUBMISSION.md). The source archive is created with `node scripts/package-source.mjs`; it excludes dependencies, build output and local configuration.

## License

[MIT](LICENSE). Steam and Valve are trademarks of Valve Corporation. Steam data and the Steam Web API are provided as is and as available, without warranties of accuracy, availability or fitness. Use is at your own risk; neither the author nor Valve guarantees service availability or accepts liability for reliance on the displayed status to the extent allowed by applicable law.




