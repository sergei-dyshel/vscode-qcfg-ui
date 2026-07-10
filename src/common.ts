/**
 * @file Shared code between modules.
 */

import type { Commands } from "@sergei-dyshel/vscode";

export { baseCommandsMetadata } from "vscode-qcfg/interop";

/**
 * Metadata for commands shared between multiple extensions and defined via
 * command definers provided by `qcfg-js-vscode` library.
 *
 * Uses the `qcfg-ui.` prefix to avoid collisions with identically-named
 * commands in the `vscode-qcfg` extension.
 *
 * For new decorator-based commands, unique across all extensions, use
 * `baseCommandsMetadata` instead so the command receives the standard `qcfg.`
 * prefix.
 */
export const baseSharedCommandsMetadata = {
  namePrefix: "qcfg-ui",
  category: "qcfg-ui",
} satisfies Commands.BaseMetadata;
