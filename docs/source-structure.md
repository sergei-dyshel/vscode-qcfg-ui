# Source code structure

Map of files in [../src/](../src/) grouped by area. One-line descriptions are sourced from each file's `@file` JSDoc — keep this document in sync when those change.

## Entry point and core

- `extension.ts` — Extension entry point.
- `all-modules.ts` — Side-effect imports of every feature module, shared between the extension main entry and the tool that updates `package.json`, so that each module's `Modules.register(activate)` call is picked up during activation.
- `common.ts` — Shared code between modules.
- `logging.ts` — Logging setup.
- `debug.ts` — Debug commands and configuration.
- `update-package-json.ts` — Regenerates the `contributes` block of `package.json`.

## Feature modules

- `workspace-history.ts` — Persistent workspace history. Tracks opened folders/workspaces per remote environment and exposes commands to open them.
- `window-state.ts` — Window-related code. Defines commands related to window management (some exported to other extensions) and adds window tracking.
- `os-notification.ts` — OS-level notifications on macOS.
- `language.ts` — Language-related services. Aggregates language configurations and color-theme paths from installed VSCode extensions.
- `color-theme.ts` — Color theme related.
- `todo-completion.ts` — Completion provider for code comments starting with the `TODO` keyword. </content> </invoke>
