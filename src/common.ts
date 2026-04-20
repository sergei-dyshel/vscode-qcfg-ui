import type { Commands } from "@sergei-dyshel/vscode";

export const baseCommandsMetadata = {
  namePrefix: "qcfg",
  category: "qcfg",
} satisfies Commands.BaseMetadata;

/**
 * Metadata to use for commands defined by `qcfg-js-vscdoe` library, to
 * differentiate from `qcfg-ws`.
 */
export const baseSharedCommandsMetadata = {
  namePrefix: "qcfg-ui",
  category: "qcfg-ui",
} satisfies Commands.BaseMetadata;
