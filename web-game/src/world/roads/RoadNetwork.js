export const CITY_BOUNDS = 250;
export const ROAD_WIDTH = 15;
export const SIDEWALK_WIDTH = 3.2;
export const ROAD_CENTERS = Object.freeze([-200, -100, 0, 100, 200]);

function makeSegmentRanges(centers, bounds = CITY_BOUNDS, exclusion = ROAD_WIDTH / 2 + SIDEWALK_WIDTH) {
  const ranges = [];
  let cursor = -bounds;
  for (const crossing of centers) {
    const start = Math.max(-bounds, crossing - exclusion);
    const end = Math.min(bounds, crossing + exclusion);
    if (start - cursor > 0.05) ranges.push({ start: cursor, end: start });
    cursor = Math.max(cursor, end);
  }
  if (bounds - cursor > 0.05) ranges.push({ start: cursor, end: bounds });
  return ranges;
}

export function createRoadNetworkLayout() {
  const centers = [...ROAD_CENTERS];
  const sidewalks = [];
  const corners = [];
  const crosswalks = [];
  const stopLines = [];
  const centerDashes = [];
  const ranges = makeSegmentRanges(centers);

  for (const center of centers) {
    for (const side of [-1, 1]) {
      const offset = ROAD_WIDTH / 2 + SIDEWALK_WIDTH / 2;
      for (const segment of ranges) {
        sidewalks.push({ axis: 'z', x: center + side * offset, ...segment });
        sidewalks.push({ axis: 'x', z: center + side * offset, ...segment });
      }
    }

    for (const crossing of centers) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        corners.push({
          x: center + sx * (ROAD_WIDTH / 2 + SIDEWALK_WIDTH / 2),
          z: crossing + sz * (ROAD_WIDTH / 2 + SIDEWALK_WIDTH / 2)
        });
      }
      for (const side of [-1, 1]) {
        crosswalks.push({ axis: 'x', center, crossing, offset: side * 9.2 });
        crosswalks.push({ axis: 'z', center, crossing, offset: side * 9.2 });
        stopLines.push({ axis: 'x', center, crossing, offset: side * 8.15 });
        stopLines.push({ axis: 'z', center, crossing, offset: side * 8.15 });
      }
    }

    for (let along = -240; along <= 240; along += 12) {
      if (centers.some(c => Math.abs(along - c) < 13)) continue;
      centerDashes.push({ axis: 'z', center, along });
      centerDashes.push({ axis: 'x', center, along });
    }
  }

  return Object.freeze({
    bounds: CITY_BOUNDS,
    roadWidth: ROAD_WIDTH,
    sidewalkWidth: SIDEWALK_WIDTH,
    centers: Object.freeze(centers),
    sidewalks: Object.freeze(sidewalks),
    corners: Object.freeze(corners),
    crosswalks: Object.freeze(crosswalks),
    stopLines: Object.freeze(stopLines),
    centerDashes: Object.freeze(centerDashes)
  });
}

export function validateRoadNetworkLayout(layout = createRoadNetworkLayout()) {
  const errors = [];
  if (layout.centers.length !== 5) errors.push('expected five road corridors per axis');
  if (layout.corners.length !== layout.centers.length ** 2 * 4) errors.push('intersection corner count mismatch');
  if (layout.crosswalks.length !== layout.centers.length ** 2 * 4) errors.push('crosswalk count mismatch');
  if (layout.stopLines.length !== layout.crosswalks.length) errors.push('stop-line count mismatch');
  for (const item of layout.sidewalks) {
    if (!(item.end > item.start)) errors.push('sidewalk segment has non-positive length');
    if (layout.centers.some(c => item.start < c + layout.roadWidth / 2 + layout.sidewalkWidth &&
      item.end > c - layout.roadWidth / 2 - layout.sidewalkWidth)) {
      errors.push('sidewalk segment overlaps an intersection exclusion zone');
      break;
    }
  }
  return { valid: errors.length === 0, errors };
}
