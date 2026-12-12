# Stage 8A — Economy Core, Inventory and Save Compatibility

## Scope
Adds a transaction-backed virtual wallet and validated inventory while retaining existing Stage 1–7 systems. No real-money, banking, card or payment integration is present.

## Economy
- Non-negative integer TMT balance, capped at 1,000,000,000.
- Auditable transactions include ID, type, amount, before/after balance, timestamp and description.
- Duplicate transaction IDs are rejected before wallet mutation.
- Legacy ShopSystem balance writes are supported and recorded as legacy adjustments.

## Inventory
- Registry definitions cover all requested categories.
- Stack size, slot count and carried weight are bounded.
- Mission items cannot be accidentally removed or sold.
- Clothing and accessory equip slots persist as data; player skeleton and GLB are not modified in 8A.
- Inventory UI is created as a lightweight DOM panel and only rerenders while open or after inventory changes.

## Save compatibility
- SaveSystem writes schema version 2 and reads version 1.
- Existing economy, shop, mission, Stage 7, player and survival fields remain in the snapshot.
- economyV2 and inventoryV1 are optional validated extensions.

## Deferred
- 8B: full clothing preview and shop purchase flow.
- 8C: vehicle dealership and property ownership.
- 8D: business simulation, NPC economy and mission reward idempotency.
- Physical Android visual/performance verification remains outstanding.
