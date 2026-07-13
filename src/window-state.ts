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
import { window } from "vscode";
import { focusWindow, setWindowId } from "vscode-qcfg/interop";

const logger = new ModuleLogger({ name: "window-state" });

let windowId: number | undefined;

/** Incremented each time window is focused/unfocused */
let generation = 0;

async function focusWindowImpl() {
  if (!windowId) {
    logger.warn("Window ID not set yet, can not focus");
    return;
  }
  logger.info("Focusing current window");
  await MacOS.focusWindow(windowId);
  reportAsyncErrors(
    asyncWait(
      `window ${windowId} to be focused`,
      100, // intervalMs
      3000, // timeoutMs
      async () => windowId === (await MacOS.getActiveWindowId()),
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
  const msg = state.focused ? "Focused" : "Unfocused";
  generation++;
  logger.trace(`${msg}, gen ${generation}`);
  if (state.focused && !windowId) {
    reportAsyncErrors(getWindowId());
  }
}

async function getWindowId() {
  const gen = generation;
  const newWindowId = await MacOS.getActiveWindowId();
  // if focus changed during getting window ID, its value may be unreliable
  if (!isWindowFocused() || generation !== gen) return;
  windowId = newWindowId;
  logger.info(`Window id: ${windowId}`);
  reportAsyncErrors(pushWindowId(windowId));
  reportAsyncErrors(agentHookClearNotification(windowId));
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
   * Vscode starts with window.state.focused === true, even if window is not
   * focused Therefore we can not rely on it on start. Instead we we listen for
   * various activity events as a proof that window is active. Upon first even
   * of this type we remove all the listeners.
   */
  const anyActivityListeners = new DisposableCollection();
  const callback = () => {
    anyActivityListeners.dispose();
    if (generation !== 0) return;
    reportAsyncErrors(getWindowId());
  };
  anyActivityListeners.disposables.push(
    listen(window.onDidChangeActiveTextEditor, callback),
    listen(window.onDidChangeTextEditorVisibleRanges, callback),
    listen(window.onDidChangeVisibleTextEditors, callback),
    listen(window.onDidChangeTextEditorSelection, callback),
  );

  context.subscriptions.push(
    focusWindow.register(focusWindowImpl),
    listen(window.onDidChangeWindowState, windowStateChanged),
    anyActivityListeners,
  );
}

Modules.register(activate);
