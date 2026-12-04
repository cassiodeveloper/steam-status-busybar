# SteamStatus

See your own Steam presence and current game on BUSY Bar. The app connects directly to the official Steam Web API over HTTPS. No companion, desktop service or computer needs to stay on after installation. Internet access is required.

An original pixel-art mini arcade fills the front display's height. Its decorative CRT animation plays natively on the firmware for online presence; other states use quiet artwork. It does not imply that a game is running. The adjacent game title scrolls natively when needed, with a compact presence label above it. The rear display provides a larger title, additional context and controls. No library, friends, achievements, playtime or progress are fetched.

## Requirements and setup

- Tested on stock BUSY Bar firmware 1.5.1, HTTP API 27.16.0. Other firmware versions and network conditions are not guaranteed.
- Wi-Fi internet access to Steam and your own 17-digit SteamID64.
- Your own personal Steam Web API user key, obtained privately from the [Steam API key page](https://steamcommunity.com/dev/apikey). Accept Valve's API terms. Do not use a publisher key or someone else's key.
- Open SteamStatus settings in the bar's local web interface. Insert the key and numeric SteamID64, save, then exit and reopen the app. A vanity username is not a SteamID64. Never post credentials in chat, issues, screenshots or source files.
- Select Apps mode. An active BUSY or CUSTOM work session can hide the app because it has higher display priority.

## Privacy and availability

This MVP requires a public profile to report presence. Public Game details and a game not marked private are necessary for visible game activity, but do not guarantee that Steam returns every field. The key does not bypass privacy settings, even for its owner. Change Steam privacy settings only if you want to share that information.

Missing or hidden data is shown as unavailable, never inferred as offline or not playing. Offline with an asterisk means Steam reports offline; invisible mode cannot be distinguished. NO DATA on the title line means that no usable game field was returned. People near the bar can see displayed activity.

Each installation uses its owner's key in a request header, outside the URL. The app has no author-operated backend, analytics or persistent profile cache. Settings are stored by the device firmware. Protect device and local interface access. Read the [privacy policy](https://github.com/cassiodeveloper/steam-status-busybar/blob/main/docs/PRIVACY.md) before configuring the app.

## Controls and recovery

- Start or OK requests a refresh while respecting the cooldown. The rear display shows the remaining wait.
- Back exits the app. Pending responses cannot reopen its screen.
- Empty or invalid settings show Setup. Save corrected values and restart.
- Rejected authentication shows Check key. Fix the key privately and restart.
- Network, rate-limit or service failures show No data. Check Wi-Fi and wait before retrying. Do not disable TLS validation.

Normal refresh runs 60 seconds after the previous request completes. Failures back off to 15 minutes; a longer Steam Retry-After is respected. This is a periodically updated display, not a real-time Steam client. Unsupported characters use an ASCII fallback.

Independent community project, not affiliated with or endorsed by Valve, Steam, BUSY or Flipper FZCO. Steam data is provided as is and as available. API availability and catalog approval are not guaranteed. Source code is MIT licensed.
