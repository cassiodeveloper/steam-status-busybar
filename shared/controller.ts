import { config, setup, summary, type View } from './steam';
type Deps = {
  settings(): Promise<unknown>;
  request(key: string, id: string, active: () => boolean): Promise<{ status: number; body?: unknown; retryMs?: number }>;
  draw(view: View): Promise<unknown>;
  clear(): Promise<unknown>;
  later(callback: () => void, ms: number): number;
  cancel(timer: number): void;
  now(): number;
  report(): void;
};
export function controller(d: Deps) {
  let stopped = false, drawing = false, dirty = false, polling = false;
  let initialized = false, failures = 0, notBefore = 0;
  let timer: number | undefined;
  let credentials: ReturnType<typeof config> = null;
  let view: View = { status: 'Loading', game: 'Please wait', note: 'Reading app settings' };
  let drawPromise: Promise<unknown> = Promise.resolve();
  function draw(): void {
    if (stopped) return;
    if (drawing) { dirty = true; return; }
    drawing = true; dirty = false;
    drawPromise = d.draw(view).catch(d.report).then(() => {
      drawing = false;
      if (!stopped && dirty) draw();
    });
  }
  function update(next: View): void { if (!stopped) { view = next; draw(); } }
  function schedule(ms: number): void {
    if (stopped) return;
    if (timer !== undefined) d.cancel(timer);
    timer = d.later(() => { timer = undefined; void poll(); }, ms);
  }
  async function poll(): Promise<void> {
    if (stopped || polling || !credentials) return;
    const wait = notBefore - d.now();
    if (wait > 0) { schedule(wait); return; }
    if (timer !== undefined) { d.cancel(timer); timer = undefined; }
    polling = true;
    update({ status: 'Refreshing', game: view.game, note: 'Contacting Steam' });
    let delay = 60000;
    try {
      const r = await d.request(credentials.key, credentials.id, () => !stopped);
      if (stopped) return;
      if (r.status === 401 || r.status === 403) {
        credentials = null;
        update({ status: 'Check key', game: 'Open settings', note: 'Save key and restart app' });
        return;
      }
      if (r.status !== 200) {
        if (r.status === 429) delay = Math.max(60000, r.retryMs || 0);
        throw new Error('Steam request failed');
      }
      update(summary(r.body, credentials.id));
      failures = 0;
    } catch {
      if (!stopped) {
        failures++;
        delay = Math.max(delay, Math.min(900000, 60000 * Math.pow(2, Math.min(failures - 1, 4))));
        update({ status: 'No data', game: 'Try again', note: 'Network or Steam unavailable' });
      }
    } finally {
      polling = false;
      notBefore = d.now() + delay;
      if (!stopped && credentials) schedule(delay);
    }
  }
  async function start(): Promise<void> {
    if (initialized || stopped) return;
    initialized = true; draw();
    try {
      const values = await d.settings();
      if (stopped) return;
      credentials = config(values);
      if (!credentials) { update(setup); return; }
      await poll();
    } catch { update(setup); }
  }
  function refresh(): void {
    if (stopped) return;
    if (!credentials) { update(setup); return; }
    if (polling) return;
    // Manual refresh respects the automatic cooldown and failure backoff.
    if (d.now() < notBefore) {
      update({ ...view, note: 'Refresh in ' + Math.ceil((notBefore - d.now()) / 1000) + 's' });
      return;
    }
    void poll();
  }
  function stop(unbind: () => void): void {
    if (stopped) return;
    stopped = true; dirty = false;
    if (timer !== undefined) { d.cancel(timer); timer = undefined; }
    d.later(unbind, 0);
    // Clear only after the already-sent draw settles, preventing resurrection.
    void drawPromise.then(d.clear).catch(d.report);
  }
  return { start, refresh, stop };
}
