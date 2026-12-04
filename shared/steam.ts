export type View = { status: string; game: string; note: string };
export type Config = { key: string; id: string };
export const setup: View = { status: 'Setup', game: 'Open settings', note: 'Set API key and SteamID64' };
export function config(values: unknown): Config | null {
  if (!values || typeof values !== 'object') return null;
  const v = values as Record<string, unknown>;
  const key = typeof v.api_key === 'string' ? v.api_key.trim() : '';
  const id = typeof v.steam_id === 'string' ? v.steam_id.trim() : '';
  return /^[a-fA-F0-9]{32}$/.test(key) && /^[0-9]{17}$/.test(id) ? { key, id } : null;
}
// Printable ASCII only: embedded Latin fonts cannot render arbitrary Unicode.
export function ascii(value: string): string {
  const accents = 'ÀÁÂÃÄÅàáâãäåÈÉÊËèéêëÌÍÎÏìíîïÒÓÔÕÖòóôõöÙÚÛÜùúûüÇçÑñÝýÿ';
  const plain =   'AAAAAAaaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNnYyy';
  let out = '';
  for (let i = 0; i < Math.min(value.length, 256); i++) {
    const c = value.charAt(i), at = accents.indexOf(c);
    out += at >= 0 ? plain.charAt(at) : /[\x20-\x7e]/.test(c) ? c : '?';
  }
  return out.replace(/\?+/g, '?').replace(/ +/g, ' ').trim();
}
export function summary(body: unknown, id: string): View {
  const players = (body as { response?: { players?: unknown } } | null)?.response?.players;
  if (!Array.isArray(players)) throw new Error('Invalid response');
  const p = players.find(p => p && p.steamid === id);
  if (!p) return { status: 'Unavailable', game: 'No profile', note: 'Check ID or profile privacy' };
  if (p.communityvisibilitystate !== 3)
    return { status: 'Unavailable', game: 'Profile hidden', note: 'Check Steam profile privacy' };
  const states = ['Offline*', 'Online', 'Busy', 'Away', 'Snooze', 'Trade', 'Play'];
  const presence = Number.isInteger(p.personastate) ? states[p.personastate] : undefined;
  const name = typeof p.gameextrainfo === 'string' ? ascii(p.gameextrainfo) : '';
  const game = name || (typeof p.gameid === 'string' && /^[0-9]+$/.test(p.gameid) ? 'Game ' + p.gameid : 'Game unavailable');
  return { status: presence || 'Unavailable', game, note: presence === 'Offline*' ? 'Steam reports offline/invisible' : 'Missing game may be private' };
}
