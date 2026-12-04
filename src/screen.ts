import { column, render, textWidth } from '@busy-app/busy-lib';
import type { device } from '../shared/device';
import { ascii, type View } from '../shared/steam';

const WHITE = '#EBF4FFFF';
const MUTED = '#9CAFC3FF';
const BACK_WIDTH = 140; // Keep clear of the firmware's rear status rail.
const SCROLL = { scroll_start_delay: 1500, scroll_repeat_delay: 2000 };

function presenceColor(status: string): string {
  if (status === 'Online') return '#79DE94FF';
  if (['Away', 'Snooze'].includes(status)) return '#F0BD6BFF';
  if (['Busy', 'Trade', 'Play'].includes(status)) return '#78CFFFFF';
  return MUTED;
}

function fit(text: string, width: number): string {
  const clean = ascii(text);
  if (textWidth(clean, 'small') <= width) return clean;
  let end = clean.length;
  while (end > 0 && textWidth(clean.slice(0, end) + '...', 'small') > width) end--;
  return clean.slice(0, end) + '...';
}

function splitTitle(title: string): [string, string] {
  let end = 0;
  while (end < title.length && textWidth(title.slice(0, end + 1), 'large') <= BACK_WIDTH) end++;
  if (end === title.length) return [title, ''];
  const space = title.lastIndexOf(' ', end);
  if (space > 0) end = space;
  return [title.slice(0, end), title.slice(end).trim()];
}

export function screen(view: View): Parameters<typeof device.DisplayDraw>[0]['elements'] {
  const game = ascii(view.game);
  const gameLabel = game === 'Game unavailable' ? 'NO DATA'
    : game === 'Profile hidden' ? 'PRIVATE' : game.toUpperCase();
  const color = presenceColor(view.status);
  const animated = ['Online', 'Busy', 'Trade', 'Play'].includes(view.status);
  // The firmware owns the cabinet animation and the adjacent title's marquee.
  const front = render(column({ justify: 'center', align: 'start', gap: 2, width: 51, height: 16 }, [
    { type: 'text', id: 'status', text: ascii(view.status).toUpperCase(), font: 'tiny', color },
    { type: 'text', id: 'game', text: gameLabel, font: 'small', color: WHITE,
      width: 51, scroll_rate: textWidth(gameLabel, 'small') > 51 ? 600 : 0, ...SCROLL },
  ]));
  for (const e of front) { e.x = (e.x || 0) + 20; e.timeout = 0; }
  const text = (id: string, value: string, y: number) => ({
    id, type: 'text' as const, display: 'back' as const, x: 4, y, align: 'top_left' as const,
    text: value, font: 'small' as const, color: WHITE, timeout: 0,
  });
  const [first, rest] = splitTitle(game);
  const caption = ['Setup', 'Check key'].includes(view.status) ? 'CONFIGURATION'
    : ['Loading', 'No data'].includes(view.status) ? 'CONNECTION' : 'CURRENT GAME';
  return [
    ...front,
    { id: 'arcade', type: 'animation', display: 'front', x: 0, y: 0, align: 'top_left', timeout: 0,
      path: animated ? 'animations/arcade-live.anim' : 'animations/arcade-quiet.anim',
      section: 'default', loop: animated },
    text('back_title', 'STEAMSTATUS', 3),
    { ...text('back_presence', ascii(view.status).toUpperCase(), 3), x: 144, align: 'top_right' },
    { id: 'back_divider', type: 'rectangle', display: 'back', x: 4, y: 17, width: BACK_WIDTH, height: 1,
      fill: 'solid', fill_colors: ['#FFFFFF44'], border_width: 0, timeout: 0 },
    { ...text('back_caption', caption, 22), color: '#FFFFFF88' },
    { ...text('back_game1', first, 33), font: 'large' },
    { ...text('back_game2', rest, 46), font: 'large', width: BACK_WIDTH,
      scroll_rate: textWidth(rest, 'large') > BACK_WIDTH ? 600 : 0, ...SCROLL },
    { ...text('back_note', fit(view.note, BACK_WIDTH), 61), color: '#FFFFFF99' },
    { ...text('back_controls', 'START/OK refresh   BACK exit', 71), color: '#FFFFFF77' },
  ];
}
