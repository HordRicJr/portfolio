/**
 * How far along its route the plane is, from 0 to 1, when every section gets an
 * equal share of the route whatever its height. `tops` are the page offsets of
 * the sections, `y` the reading line and `end` the height of the page.
 */
export function flightPosition(tops: number[], y: number, end: number) {
  let current = 0;
  tops.forEach((top, i) => {
    if (y >= top) current = i;
  });
  const from = tops[current];
  const to = tops[current + 1] ?? end;
  const within = to > from ? Math.min(1, Math.max(0, (y - from) / (to - from))) : 0;
  return { current, progress: (current + within) / tops.length };
}
