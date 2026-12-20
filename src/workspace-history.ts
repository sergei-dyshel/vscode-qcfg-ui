/**
 * @file Persistent workspace history.
 *
 *   Tracks opened folders/workspaces per remote environment and exposes commands
 *   to open them.
 */

import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { arrayRemove } from "@sergei-dyshel/typescript/array";
import {
  BuiltinCommand,
  Commands,
  GenericQuickPick,
  getWindowTitle,
  getWorkspaceRoot,
  getWorkspaceRootName,
  Message,
  Modules,
  PersistentScope,
  PersistentState,
  QuickPickButtons,
  RemoteEnv,
} from "@sergei-dyshel/vscode";
import { listen } from "@sergei-dyshel/vscode/error-handling";
import { BuiltinIcon } from "@sergei-dyshel/vscode/icon";
import type { ExtensionContext } from "vscode";
import { workspace } from "vscode";
import { baseCommandsMetadata } from "./common";

const logger = new ModuleLogger({ name: "workspace-history" });

interface HistoryEntry {
  /** Path to workspace file or single folder */
  root: string;

  /** Custom title if present in `workspace.title` */
  title?: string;

  /** Remove environment in which workspace is opened */
  remote?: RemoteEnv;
}

const persistentState = new PersistentState<HistoryEntry[]>(
  "workspaceHistory.v2",
  [],
  PersistentScope.GLOBAL,
);

const WINDOW_TITLE = "window.title";

const WORKSPACE_FILE_EXTENSION = ".code-workspace";

/** History with given entry, ignores title when comparing */
function filterOutEntry(history: HistoryEntry[], entry?: HistoryEntry) {
  if (!entry) return [...history];
  return history.filter(
    (otherEntry) =>
      otherEntry.root !== entry.root ||
      !RemoteEnv.equal(otherEntry.remote, entry.remote),
  );
}

/** History entry for current workspace/folder, or `undefined` for untitled */
function getCurrentEntry(): HistoryEntry | undefined {
  const root = getWorkspaceRoot();
  if (!root) return undefined;
  return {
    root,
    remote: RemoteEnv.current(),
    title: getWindowTitle(),
  };
}

/**
 * Open a folder or workspace from the history in the same or a new window.
 */
async function openFromHistory(newWindow: boolean) {
  // a copy, so that a removal the user declines leaves the stored history as is
  const history = [...persistentState.get()];
  const removedItems: HistoryEntry[] = [];
  const filteredHistory = filterOutEntry(history, getCurrentEntry());

  const qp = new GenericQuickPick<HistoryEntry>((entry) => ({
    iconPath: (entry.root.endsWith(WORKSPACE_FILE_EXTENSION)
      ? BuiltinIcon.FOLDER_LIBRARY
      : BuiltinIcon.FOLDER
    ).themeIcon,
    label:
      (entry.title ?? getWorkspaceRootName(entry.root)) +
      (entry.remote ? ` (${entry.remote.name})` : ""),
    description: entry.root,
  }));
  qp.options.placeholder = newWindow
    ? "Open in NEW window"
    : "Open in SAME window";
  qp.addCommonItemButton(QuickPickButtons.REMOVE, (entry) => {
    logger.debug(`Removing ${entry.root} from folders/workspaces history`);
    arrayRemove(filteredHistory, entry);
    arrayRemove(history, entry);
    removedItems.push(entry);
    qp.items = filteredHistory;
  });
  qp.items = filteredHistory;

  const entry = await qp.select();
  if (removedItems.length > 0) {
    const ok = await Message.askModal(
      "warn",
      `Do you really want to remove ${removedItems.length} items from history}`,
      "Yes",
    );
    if (ok) {
      await persistentState.update(history);
    }
  }

  if (!entry) return;
  const remote = entry.remote;
  await (remote
    ? BuiltinCommand.openFolder(
        RemoteEnv.toRemoteUri(entry.root, remote),
        newWindow,
      )
    : BuiltinCommand.openFolder(entry.root, {
        forceNewWindow: newWindow,
        forceLocalWindow: true,
      }));
}

async function updateHistory() {
  const curEntry = getCurrentEntry();
  if (!curEntry) return;

  logger.info("Pushing item to top of workspace history", curEntry);
  const history = filterOutEntry(persistentState.get(), curEntry);
  history.unshift(curEntry);
  await persistentState.update(history);
}

async function activate(context: ExtensionContext) {
  context.subscriptions.push(
    listen(workspace.onDidChangeConfiguration, async (event) => {
      if (!event.affectsConfiguration(WINDOW_TITLE)) return;
      logger.info("Window title updated");
      await updateHistory();
    }),
  );

  await updateHistory();
}

@Commands.Global({
  ...baseCommandsMetadata,
  nameInfix: "openRecent",
})
export class WorkspaceHistoryCommands {
  @Commands.GlobalCommand({
    title: "Open recent workspace (SAME window)",
    keybinding: "cmd+k cmd+o",
  })
  static sameWindow() {
    return openFromHistory(false /* newWindow */);
  }

  @Commands.GlobalCommand({
    title: "Open recent workspace (NEW window)",
    keybinding: "cmd+k shift+cmd+o",
  })
  static newWindow() {
    return openFromHistory(true /* newWindow */);
  }
}

Modules.register(activate);
