/**
 * @file Extension entry point.
 */

import {
  Commands,
  ExtensionContext,
  ExtensionUpdateChecker,
  Modules,
  ProposedApi,
} from "@sergei-dyshel/vscode";
import { reportAsyncErrors } from "@sergei-dyshel/vscode/error-handling";
import "./all-modules";
import { installSourceMapSupport } from "@sergei-dyshel/node/callsites";
import { sortObjectKeys } from "@sergei-dyshel/typescript/object";
import { logger, setupLogging } from "./logging";

installSourceMapSupport();

export async function activate(context: ExtensionContext.Type) {
  ExtensionContext.set(context);

  await setupLogging();
  await ProposedApi.detectStandard();

  logger.info("Extension activating");
  logger.info("Extension host PID: ", process.pid);
  logger.debug("Environment: ", sortObjectKeys(process.env));
  await Modules.activateAll(context);
  Commands.register();

  // run async to save on activation time
  reportAsyncErrors(
    ExtensionUpdateChecker.register({ allowInDevelopmentMode: false }),
  );
}

export function deactivate() {
  logger.info("Extension deactivating");
}
