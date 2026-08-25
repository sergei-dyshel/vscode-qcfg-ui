# Source code structure

Map of files in [../src/](../src/) grouped by area. One-line descriptions are the `@file` **summary line only** (never the body) — keep this document in sync when those change.

## Entry point and core

- `extension.ts` — Extension entry point.
- `all-modules.ts` — Side-effect imports of every extension feature module.
- `common.ts` — Shared code between modules.
- `logging.ts` — Logging setup.
- `debug.ts` — Debug commands and configuration.
- `update-package-json.ts` — Regenerates the `contributes` block of `package.json`.

## Feature modules

- `workspace-history.ts` — Persistent workspace history.
- `window-state.ts` — Window-related code.
- `os-notification.ts` — OS-level notifications on macOS.
- `language.ts` — Language-related services.
- `color-theme.ts` — Color theme related.
- `todo-completion.ts` — Completion provider for code comments starting with TODO keyword.
