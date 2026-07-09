/**
 * @file Logging setup.
 */

import { RootLogger } from "@sergei-dyshel/node/logging";
import {
  configureLogging,
  defineCommonLoggingCommands,
} from "@sergei-dyshel/vscode";
import { baseSharedCommandsMetadata } from "./common";

export const logger = RootLogger.get();

export function setupLogging() {
  return configureLogging("qcfg-ui");
}

defineCommonLoggingCommands(baseSharedCommandsMetadata);
