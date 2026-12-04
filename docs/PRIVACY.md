# Privacy policy

Effective 2026-12-02. SteamStatus is an independently developed local display app.

By configuring it, you request the display of your own Steam profile activity. The app reads your personal Steam Web API user key and SteamID64 from the BUSY Bar's settings, stored on that device in the country where you keep it. It sends them over HTTPS directly to Valve's Steam Web API. The author receives no credentials, requests or telemetry and runs no backend for this app. Valve's processing is governed by [Valve's privacy policy](https://store.steampowered.com/privacy_agreement/) and [Steam API terms](https://steamcommunity.com/dev/apiterms), including Valve's international processing practices.

Returned profile data is processed in memory on your bar. Only visibility, presence and current game information is used; there is no on-disk profile cache, history or analytics. Other profile fields may be present in Valve's response but are discarded. App logs contain only generic local operation errors and no keys, profile bodies or personal identifiers. Firmware/network diagnostics are outside the app's control; review logs before sharing them.

Anyone who can see your displays may see the game and presence. Anyone with sufficient device or local web-interface access may be able to read settings. These are firmware-managed settings, not a secret vault. Protect access to the bar and its network. The local HTTP configuration interface is distinct from the app's HTTPS connection to Steam; prefer USB or a trusted local network for configuration.

To stop requests, exit the app. A request already in flight may finish, but its result is ignored. To remove credentials, replace both fields with empty values in the local settings UI and save. Uninstalling alone may retain settings on the firmware. You can revoke your key on Steam's API-key page. No author-side deletion request is necessary because the author collects nothing.

Never submit a key, SteamID64, password, token, exported settings or an unreviewed debug log in public issues or source archives. Community users supply their own keys; keys are not shared by the app author.
