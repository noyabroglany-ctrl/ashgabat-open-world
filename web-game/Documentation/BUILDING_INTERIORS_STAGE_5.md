# Building Interiors — Stage 5

## Delivered
- Six enterable categories: local shop, apartment, office, restaurant, shopping center and hotel.
- Procedural room shells: floor, ceiling, walls, front doorway, door and window.
- Reusable procedural furniture: sofa, chair, table, bed, wardrobe, shelving, kitchen units, office desks, computers, reception counters, lamps and plants.
- Exterior entrance markers and a shared enter/exit interaction flow.
- Separate interior movement bounds and furniture collision checks.
- Demonstration interactions for product inspection, checkout, restaurant menu, seating, meeting room and elevator panel.
- Interior lighting reacts to DayNightController daylight updates.
- Lazy procedural room creation on entry; geometry disposal on exit.
- GLTFLoader entry point for future GLB interior assets.

## Current limitations
- Interior spaces are first-pass open-plan layouts rather than fully separated multi-room floor plans.
- Shopkeeper, restaurant customers and office staff are not animated NPCs in this stage.
- Elevator panel is a demonstration; it does not move the player between floors.
- Product and menu panels are local demonstrations; there is no payment or external commerce integration.
- GLB loading is supported as a loader utility, but no separate interior GLB assets are bundled.
- Physical Android device validation is still required.
