# World Feature Stub

`src/features/world` remains as a documentation pointer while all active Phaser scenes live under `src/features/game/scenes`:

- `FarmScene.ts` – overworld farm rendering + interaction zones
- `CombatScene.ts` – battle playback (Phase 4 work)
- `WorldScene.ts` – island navigation, travel nodes, and raid entry points

When adding world-specific helpers (asset loading, island HUD overlays, etc.), place runtime code inside `src/features/game` so it can access the global XState actor. Use this folder only for:

1. README/documentation updates (like this file)
2. Type stubs that describe world-facing APIs
3. Re-exporting utilities if other modules still import from `features/world`

Relevant specs:
- `META/DOMAIN-WORLD.md`
- `META/ARCHITECTURE.md` (Phaser integration section)
- `META/TODOs/FINALIZATION_PLAN.md` (Island system phases)
