# Stage 9 — Save/Load, Player Profile & Game Settings

## Schema
- Save schema version 3 stores player transform/camera, profile progression, wallet and transaction snapshot, inventory/equipped slots, ownership collections, mission state, world state and game settings.
- Existing Stage 1–8 version 1/2 local save records are migrated into slot 1 on first launch. The legacy key is retained unless a new-game reset is explicitly selected.

## Storage and recovery
- Native Capacitor builds use @capacitor/preferences; browser and test environments use localStorage with an in-memory test fallback.
- Five manual slots and one reserved autosave slot are supported.
- Save operations are serialized through a promise queue. Existing manual slots require explicit overwrite confirmation in the UI.
- Before overwriting a slot, the previous record is copied to a backup key. Loading a corrupt primary record falls back to the backup and attempts to restore it.
- Invalid JSON, unsupported versions and malformed snapshots are rejected without throwing into the game loop.

## Runtime integration
- Existing Stage 7 MissionController and Stage 8 EconomyManager/InventoryManager remain the source of truth; Stage 9 snapshots their current state instead of reimplementing them.
- PlayerProfile records level, XP, achievements, completed missions and future ownership collections.
- GameSettings stores graphics tier, audio enablement and day/night time/speed/pause preferences.
- Autosave runs asynchronously on the existing eight-second cadence and uses a dedicated slot.

## Known boundaries
- The active branch does not yet contain full vehicle dealership, property purchase, business ownership, or clothing model systems. Save schema reserves their ownership collections but does not fabricate gameplay features.
- Native Preferences integration is compiled through Capacitor; physical Android persistence, app-kill recovery and device behavior still require on-device testing.
