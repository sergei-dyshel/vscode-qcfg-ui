/**
 * @file Shared code between modules.
 */

import type { Commands } from "@sergei-dyshel/vscode";

export { baseCommandsMetadata } from "vscode-qcfg/interop";

/**
 * Metadata to use for commands defined by `qcfg-js-vscdoe` library, to
 * differentiate from `qcfg-ws`.
 */
export const baseSharedCommandsMetadata = {
  namePrefix: "qcfg-ui",
  category: "qcfg-ui",
} satisfies Commands.BaseMetadata;
