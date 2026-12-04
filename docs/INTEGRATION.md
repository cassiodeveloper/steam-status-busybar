# Steam integration investigation

Reviewed on 2026-12-02 before implementation.

## Official API and authentication

[GetPlayerSummaries v2](https://partner.steamgames.com/doc/webapi/ISteamUser#GetPlayerSummaries) takes a user API key and a comma-separated list of up to 100 SteamIDs. This app requests exactly its owner's SteamID64. The public API origin is `https://api.steampowered.com`, as documented in the [Web API overview](https://partner.steamgames.com/doc/webapi_overview). Do not confuse it with the partner-only origin shown in some Steamworks reference examples.

The app reads optional `personastate`, `gameextrainfo`, `gameid`, and `communityvisibilitystate` fields, matches `steamid`, and discards everything else. Valve's Steamworks method page has an incomplete response example: it does not promise every optional field. The initial hardware observation confirmed the public endpoint returned presence and a current game for the configured account; this does not establish availability for private profiles or every game.

[User-key authentication](https://partner.steamgames.com/doc/webapi_overview/auth) supports the `x-webapi-key` header. The app uses this header to keep the key out of URLs. Each owner registers their own user key; there is no distributed publisher key, Steam password collection, OAuth flow or desktop login session. A SteamID64 is kept as a string to avoid JavaScript integer precision loss.

## Privacy and interpretation

Steam has separate [profile privacy](https://help.steampowered.com/en/faqs/view/588C-C67D-0251-C276) and [private games](https://help.steampowered.com/en/faqs/view/1150-C06F-4D62-4966) controls. A user key identifies the application; it is not permission to read private user activity. Public profile and public Game details are the setup conditions for this MVP, subject to API availability. Per-game privacy and invisible mode can still hide activity.

Conservative app policy: require `communityvisibilitystate === 3` before reporting presence or game activity. Missing profile, missing persona state and non-public visibility mean unavailable. Explicit persona 0 is labeled Offline* with an offline/invisible explanation; absent game fields mean Game unavailable, never Not playing. Unknown enum values stay unavailable. No playtime, progress, rich presence or activity history is inferred.

## Polling and limits

Valve's [terms](https://steamcommunity.com/dev/apiterms) limit use to 100,000 calls/day. No method-specific minimum polling interval was found in the reviewed official pages. The chosen policy is one request per completed 60-second cycle (at most about 1,440/day per continuously active installation), shared by manual and automatic refresh. Other users of the same key share its limits. Exponential backoff reaches 15 minutes; 429 honors longer Retry-After, including HTTP dates. Authentication rejection stops automatic retries. Multiple app restarts reset this session-local cooldown; there is no flash-backed rate ledger.

## Architecture decision

The [BUSY JS runtime](https://developer.busy.app/javascript-applications.html) supports remote HTTPS fetch with Wi-Fi. Steam offers a small single-profile HTTPS response; a companion adds no required capability. The app runs on the stock bar; the PC may be turned off after installation. No MQTT, TCP bridge, external drawing loop or firmware modification is involved.

`src/main.ts` adapts runtime/device APIs, `src/screen.ts` lays out the displays, `shared/controller.ts` owns polling and lifecycle, and `shared/steam.ts` validates configuration and normalizes optional data. One draw is in flight, intermediate changes coalesce, and stable element IDs allow only changed elements to be sent. A fixed pixel icon needs no animation timer.

Back marks the controller stopped synchronously, cancels the polling timer, defers listener unbinding, ignores late settings/data and clears after the pending draw completes. The remote adapter checks activity again after the Wi-Fi await, so a late local status response cannot start a Steam query after Back.

## Device and tooling evidence

The authenticated device endpoints confirmed stock firmware 1.5.1 and HTTP API 27.16.0. Its actual `/openapi.yaml` was used for installation, input, settings, display and screenshot behavior. Settings are read using AppsSettingsGet; apps cannot write settings. Screen data on this firmware is raw base64 BGR/front and low-nibble-first L4/rear despite the spec's BMP description.

Official BUSY sources: [agent entry](https://go.busy.app/agents), [development](https://docs.busy.app/bar/dev), [JS apps](https://docs.busy.app/bar/dev/js-apps), [build](https://docs.busy.app/bar/dev/js-apps/build), [runtime reference](https://developer.busy.app/javascript-applications.html), [catalog guide](https://docs.busy.app/bar/dev/js-apps/publish-in-catalog), and [catalog contribution rules](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md).
