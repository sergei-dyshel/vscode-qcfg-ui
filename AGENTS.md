# Agent instructions for vscode-qcfg-ui

This is the entry point (prompt) for AI agents when developing code in the `vscode-qcfg-ui` package. Read this file before writing or modifying source in this package.

For monorepo-wide instructions, see the root [AGENTS.md](../../AGENTS.md). Also read dependency instructions:

- [packages/qcfg-js-vscode/AGENTS.md](../qcfg-js-vscode/AGENTS.md)
- [packages/qcfg-js-node/AGENTS.md](../qcfg-js-node/AGENTS.md)
- [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md)

## Package overview

`vscode-qcfg-ui` — personal VSCode UI-layer extension. Runs with `extensionKind: ["ui"]`, meaning it activates in the UI/renderer process (not the remote host). Handles OS notifications, window state, workspace history, and other UI-specific features.

## Source layout

- `src/` — all source code. Flat structure with feature files (`os-notification.ts`, `window-state.ts`, `workspace-history.ts`, etc.).
- `src/extension.ts` — extension entry point.
- `src/all-modules.ts` — module registration (similar pattern to `vscode-qcfg`).

See [docs/source-structure.md](docs/source-structure.md) for a per-file map of `src/`, with one-line descriptions sourced from each file's entry-point `@file`.

## Key conventions

- Uses VSCode proposed APIs — see `enabledApiProposals` in `package.json`.
- Depends on `@sergei-dyshel/vscode` and `@sergei-dyshel/node`.

## Verification

Manual testing of VSCode extensions is not possible from the agent. After non-trivial changes, run the `release` task from this package directory.
