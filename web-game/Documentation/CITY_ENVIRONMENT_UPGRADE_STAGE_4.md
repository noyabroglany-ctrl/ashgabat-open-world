# City Environment Upgrade — Stage 4

## Road network
- Keeps the existing 500 × 500 city bounds and five corridor coordinates per axis.
- Uses continuous asphalt corridors so perpendicular streets meet without gaps.
- Splits sidewalk runs at junction envelopes and adds four corner pads per intersection.
- Adds zebra crossings, stop bars, and center-lane dashes that stop before junctions.
- Uses instanced curb and marking geometry to limit draw calls.
- Existing traffic signal, pedestrian, vehicle, minimap, and DayNight systems remain the owners of their current behavior.

## Validation
Run `npm test` and `npm run build` from `web-game/`.
A successful CI build does not replace visual inspection or testing on a physical Android device.

## Known limitations
- This stage keeps the existing grid layout; it does not add new streets or alter district positions.
- Turning arrows, parking bays, road speed text, and real road-sign assets remain follow-up work.
- The current minimap still renders the established grid pattern rather than sampling generated road meshes.
- Sidewalk corner pads are geometric approximations; no curb ramp collision/pathfinding changes are included.
