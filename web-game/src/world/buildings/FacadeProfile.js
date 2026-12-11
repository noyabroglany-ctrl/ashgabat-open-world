export function createFacadeProfile({ width, depth, floors, type, style = 0 }) {
  const bayWidth = type === 'office' ? 2.25 : type === 'shop' || type === 'mall' ? 3.1 : 2.7;
  const count = Math.max(1, Math.floor((width - 2.4) / bayWidth));
  const actualBayWidth = (width - 2.4) / count;
  const frontBays = Array.from({ length: count }, (_, index) => ({
    x: -width / 2 + 1.2 + actualBayWidth * (index + 0.5),
    width: Math.max(0.8, actualBayWidth * 0.62),
    height: type === 'office' ? 1.82 : 1.58,
    style: (style + index) % 3
  }));
  const floorBands = Array.from({ length: Math.max(0, floors - 1) }, (_, index) => ({
    y: (index + 1) * 3.15,
    depth: depth + 0.22,
    width: width + 0.22
  }));
  const balconies = ['residential', 'office', 'house'].includes(type)
    ? frontBays.filter((_, index) => (index + style) % 3 === 0).map(bay => ({
      x: bay.x, y: 1.05 + (style % 2) * 0.18, width: Math.min(2.2, bayWidth * 0.9), depth: 0.72
    }))
    : [];
  return { frontBays, floorBands, balconies };
}
