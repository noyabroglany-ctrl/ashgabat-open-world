# Building Interiors — Stage 5

## Delivered
- Six enterable building categories selected from actual procedural building records: local shop, apartment, office, restaurant, shopping center and high-rise hotel.
- Procedural room shells with floor, ceiling, walls, windows and a working entrance-door interaction.
- Apartment room partitions, separate room zones, bathroom fixtures and partition collision.
- Reusable furniture: sofa, chair, table, bed, wardrobe, shelves, kitchen units, bathroom fixtures, desks, computers, reception counters, lamps and elevator props.
- Procedural shopkeepers, restaurant worker/customers, office staff and hotel reception figures with lightweight idle animation.
- Product selection, demonstration shopping basket and checkout total; no real payment.
- Restaurant menu and chair/sofa seating interactions.
- Lazy office/hotel floor generation and working selection for up to three floors.
- Floor-aware player movement/jump, safe interior bounds, exit gating and outdoor-position restoration.
- Indoor minimap/floor label, quality-aware materials/lighting and DayNight integration.
- Geometry disposal on exit while preserving shared factory materials.

## Automated verification
- Tests cover six-category selection, lazy floor loading, door-before-exit gating, player movement outside the outdoor map coordinates, elevated-floor jumping, apartment partitions, bathroom fixtures, furniture bounds, NPC creation and indoor minimap drawing.
- GitHub Actions runs the complete Node test suite, Vite production build, Capacitor Android project generation, Gradle debug APK build and artifact upload.

## Limitations
- Interior NPCs are low-poly procedural figures with idle motion, not skeletal animated human characters.
- Elevator floor selection switches between generated floor spaces; it does not simulate a moving elevator cabin.
- Shop and restaurant interfaces are demonstrations only; no real payment or external commerce is connected.
- No separate interior GLB asset pack is bundled; GLTFLoader remains available for future assets.
- Samsung Galaxy A17 installation, touch ergonomics, sustained FPS, thermal behavior and memory profiling have not been tested.
