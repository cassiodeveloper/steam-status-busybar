import { device } from '@shared/device';
import { controller } from '@shared/controller';
import { screen } from './screen';
import manifest from './appmeta/manifest.json';
const APP = manifest.id;
let previous: Record<string, string> = {};
const report = () => console.error(APP + ': device operation failed');
const app = controller({
  settings: async () => (await device.AppsSettingsGet({ app_id: APP })).values,
  request: async (key, id, active) => {
    const wifi = await device.WifiStatusGet();
    if (!active() || wifi.state !== 'connected') return { status: 0 };
    // Keep the key out of URLs, using Valve's documented authentication header.
    const r = await fetch('https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?steamids=' + id,
      { headers: { 'x-webapi-key': key } });
    if (!active()) return { status: 0 };
    const retry = r.headers.get('Retry-After');
    const seconds = retry && /^[0-9]+$/.test(retry) ? Number(retry) : 0;
    const date = retry && !seconds ? Date.parse(retry) - Date.now() : 0;
    return { status: r.status, body: r.status === 200 ? await r.json() : undefined,
      retryMs: Math.max(seconds * 1000, Number.isFinite(date) ? date : 0) };
  },
  draw: async view => {
    const next: Record<string, string> = {};
    const elements = screen(view).filter(e => {
      next[e.id] = JSON.stringify(e);
      return previous[e.id] !== next[e.id];
    });
    if (elements.length) await device.DisplayDraw({ application_name: APP, priority: 50, elements });
    previous = next;
  },
  clear: () => device.DisplayClear({ application_name: APP }),
  later: (callback, ms) => setTimeout(callback, ms),
  cancel: timer => clearTimeout(timer), now: () => Date.now(), report,
});
function main(): void {
  const unbind = listen('input', event => {
    if (event.action !== 'short') return;
    if (event.key === 'back') app.stop(unbind);
    else if (event.key === 'start' || event.key === 'ok') app.refresh();
  });
  void app.start().catch(report);
}
main();

