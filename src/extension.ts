import {
  Commands,
  ExtensionContext,
  ExtensionUpdateChecker,
  ProposedApi,
} from "@sergei-dyshel/vscode";
import { logger, setupLogging } from "./logging";
import { activate as activeWorkspaceHistory } from "./workspace-history";

export async function activate(context: ExtensionContext.Type) {
  await setupLogging();
  ExtensionContext.set(context);
  await ProposedApi.detectStandard();

  logger.info("Extension activating");
  await activeWorkspaceHistory(context);
  Commands.register();

  await ExtensionUpdateChecker.register({ allowInDevelopmentMode: false });
}

export function deactivate() {
  logger.info("Extension deactivating");
}
