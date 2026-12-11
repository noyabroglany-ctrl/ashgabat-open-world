export function getBuildingVariant(index, lotIndex = 0) {
  const selector = index % 17;
  let type = 'residential';
  if (selector === 0 || selector === 12) type = 'civic';
  else if (selector === 5) type = 'mall';
  else if (selector === 3 || selector === 9) type = 'shop';
  else if (selector === 7) type = 'cafe';
  else if (selector === 14) type = 'office';
  else if (selector === 16) type = 'parking';
  else if (selector === 10) type = 'house';

  const floors = {
    civic: 4 + (lotIndex % 2),
    mall: 3,
    shop: 2 + (lotIndex % 2),
    cafe: 2,
    office: 7 + (lotIndex % 4),
    parking: 5,
    house: 1 + (lotIndex % 2),
    residential: 5 + ((index + lotIndex) % 5)
  }[type];
  const palette = ['marble', 'warm', 'stone'];
  return { type, floors, palette: palette[(index + lotIndex) % palette.length], style: index * 3 + lotIndex };
}
