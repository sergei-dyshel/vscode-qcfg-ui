/**
 * @file Window-related code.
 *
 *   Defines commands related to window management (some are exported to other
 *   extensions) and adds window tracking .
 */

import { agentHookClearNotification, MacOS } from "@sergei-dyshel/node";
import { asyncWait } from "@sergei-dyshel/node/async";
import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { DisposableCollection, Modules } from "@sergei-dyshel/vscode";
import {
  listen,
  reportAsyncErrors,
} from "@sergei-dyshel/vscode/error-handling";
import type { ExtensionContext, WindowState } from "vscode";
import { window, workspace } from "vscode";
import { focusWindow, setWindowId } from "vscode-qcfg/interop";

const logger = new ModuleLogger({ name: "window-state" });

let windowId: number | undefined;

/** Incremented each time window is focused/unfocused */
let generation = 0;

const anyActivityListeners = new DisposableCollection();

async function focusWindowImpl() {
  if (!windowId) {
    logger.warn("Window ID not set yet, can not focus");
    return;
  }
  logger.info("Focusing current window");
  await MacOS.AltTab.focusWindow(windowId);
  reportAsyncErrors(
    asyncWait(
      `window ${windowId} to be focused`,
      100, // intervalMs
      3000, // timeoutMs
      async () => windowId === (await MacOS.AltTab.getActiveWindowId()),
    ),
  );
}

/**
 * Whether current window is focused
 */
export function isWindowFocused() {
  return window.state.focused;
}

function windowStateChanged(state: WindowState) {
  if (generation === 0 && anyActivityListeners.disposables.length > 0) {
    logger.info(
      "First window state change fired before any user activity was recorded",
    );
  }
  anyActivityListeners.dispose();
  const msg = state.focused ? "Focused" : "Unfocused";
  generation++;
  logger.trace(`${msg}, gen ${generation}`);
  if (state.focused) {
    // Dismiss any pending agent-hook notification for this window. The notification group is keyed
    // by the first workspace folder, matching the key `agent-hook` derives from the vscode instance
    // it resolves for the agent's cwd.
    const folder = workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (folder) reportAsyncErrors(agentHookClearNotification(folder));
    if (!windowId) {
      reportAsyncErrors(getWindowId());
    }
  }
}

async function getWindowId() {
  if (!isWindowFocused()) return;
  const gen = generation;
  const activeWin = await MacOS.AltTab.getActiveWindow();
  // if focus changed during getting window ID, its value may be unreliable
  if (!isWindowFocused() || generation !== gen) return;
  windowId = activeWin.id;
  logger.info(
    `Window id: ${windowId}, app: ${activeWin.appName}, title: ${activeWin.title}`,
  );
  reportAsyncErrors(pushWindowId(windowId));
}

/**
 * Send window ID to vscode-qcfg
 */
async function pushWindowId(id: number) {
  await asyncWait(
    "vscode-qcfg to register setWindowId",
    200, // intervalMs
    30_000, // timeoutMs
    () => setWindowId.exists(),
  );
  await setWindowId.run(id);
  logger.info(`Pushed window ID ${id} to vscode-qcfg`);
}

function activate(context: ExtensionContext) {
  /**
   * Vscode starts with `window.state.focused === true`, even if the window is
   * not focused. To detect real activity we listen for various editor events;
   * the first one fires the callback that disposes them all.
   */
  const callback = (eventName: string) => {
    if (generation === 0) {
      logger.info(
        `First user activity recorded before windowStateChanged event fired (via ${eventName})`,
      );
    }
    anyActivityListeners.dispose();
    if (generation !== 0) return;
    reportAsyncErrors(getWindowId());
  };
  anyActivityListeners.disposables.push(
    listen(window.onDidChangeActiveTextEditor, () =>
      callback("onDidChangeActiveTextEditor"),
    ),
    // listen(window.onDidChangeTextEditorVisibleRanges, () =>
    //   callback("onDidChangeTextEditorVisibleRanges"),
    // ),
    listen(window.onDidChangeVisibleTextEditors, () =>
      callback("onDidChangeVisibleTextEditors"),
    ),
    listen(window.onDidChangeTextEditorSelection, () =>
      callback("onDidChangeTextEditorSelection"),
    ),
  );

  context.subscriptions.push(
    focusWindow.register(focusWindowImpl),
    listen(window.onDidChangeWindowState, windowStateChanged),
    anyActivityListeners,
  );
}

Modules.register(activate);
