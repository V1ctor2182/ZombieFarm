# Agent Operations Dashboard

A quick overview of live blockers, owners, and references so every agent shares the same situational awareness. Update alongside `META/TODOs/FINALIZATION_PLAN.md` when priorities change.

## Snapshot (Nov 2025)

| Metric | Status | Source |
| ------ | ------ | ------ |
| Tests failing | **332** (XState v5 React/RHL incompatibilities) | `README.md` (Current Status) |
| Active Phase | Phase 5 – Polish & Launch | `META/TODOs/FINALIZATION_PLAN.md` |
| UI integration | Phase 1 complete, Phase 2 (Modal/Button) pending | `META/UIUX.md`, Finalization Plan |
| World system | Island docs ready, Phaser scenes live under `src/features/game/scenes` | `META/DOMAIN-WORLD.md`, `src/features/world/README.md` |

## Blockers & Owners

| Blocker | Description | Owner | Links |
| ------- | ----------- | ----- | ----- |
| XState v5 test suite failures | 332 suites red after React upgrade. Needs component + machine audit. | **core-systems-engine** + **test-qa-guardian** | `README.md`, `META/TODOs/TODO-TEST.md` |
| Modal/Portal overhaul | Headless UI modal + sound hooks still outstanding for Phase 2. | **ui-ux-specialist** | `META/UIUX.md`, `META/TODOs/FINALIZATION_PLAN.md` |
| Island/world integration | World travel logic in `game/scenes/WorldScene.ts` not yet exposed via dedicated module. | **farm-module-dev** + **core-systems-engine** | `META/DOMAIN-WORLD.md`, `src/features/world/README.md` |
| Crypt storage Phase 5 polish | UI done, but remaining tests to finalize storage edge cases. | **farm-module-dev** | `META/TODOs/TODO-FARM.md` |

## Agent Focus Areas

### ui-ux-specialist
- Phase 2 goals: Modal.tsx, Button.tsx, PlantModal polish.
- Reference: `META/UIUX.md`, `src/components/ui/README-SUNFLOWERLAND.md`.

### farm-module-dev
- Crypt storage polish (Phase 5) + resource/building phases.
- Reference: `META/TODOs/TODO-FARM.md`, `META/DOMAIN-FARM.md`.

### combat-mechanics-specialist
- Preparing RaidTarget/Squad/BattleResults modals (Phase 3).
- Reference: `META/COMBAT_UI_PLAN.md`, `META/TEST-SPECS/PHASE-3-COMBAT-UI-SPECS.md`.

### core-systems-engine
- Stabilize XState v5 integration + autosave + mode handling.
- Reference: `src/features/game/gameMachine.ts`, `META/ARCHITECTURE.md`.

### test-qa-guardian
- Maintain 3,196 test suite, focus on failing modal/world suites.
- Reference: `META/TODOs/TODO-TEST.md`.

## Update Process
1. When a blocker clears or a new one appears, update this dashboard **and** the relevant TODO/plan entry.
2. Keep metrics synchronized with the latest README status section after each release/big merge.
3. Point new agents here first so they grasp open problems before touching code.
