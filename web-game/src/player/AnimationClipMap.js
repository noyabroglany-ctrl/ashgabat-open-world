const patterns = {
  idle: /(^|[-_.])idle($|[-_.])/i,
  walk: /walk(?!.*back)/i,
  run: /run(?!.*back)/i,
  jump: /jump/i,
  fall: /fall/i,
  land: /land(ing)?/i,
  turn: /turn/i,
  stop: /stop|brake|decel/i,
};
export function resolveAnimationClip(clips, state) {
  const pattern = patterns[state];
  if (!pattern || !Array.isArray(clips)) return null;
  return clips.find((clip) => pattern.test(clip.name ?? '')) ?? null;
}
