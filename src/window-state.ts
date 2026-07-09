/**
 * @file Window-related code.
 *
 *   Defines commands related to window management (some are exported to other
 *   extensions) and adds window tracking .
 */

import { agentHookClearNotification, MacOS } from "@sergei-dyshel/node";
import { asyncWait } from "@sergei-dyshel/node/async";
import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { Modules } from "@sergei-dyshel/vscode";
import {
  listen,
  reportAsyncErrors,
} from "@sergei-dyshel/vscode/error-handling";
import type { ExtensionContext, WindowState } from "vscode";
import { window } from "vscode";
import { focusWindow, setWindowId } from "vscode-qcfg/interop";

const logger = new ModuleLogger({ name: "window-state" });

/**
 * Number of consecutive identical readings after which the window ID is
 * considered stable.
 */
const WINDOW_ID_CONFIDENCE_THRESHOLD = 3;

let windowId: number | undefined;
let windowIdConfidence = 0;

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
  logger.trace(msg);
  if (state.focused) {
    // previously captured window ID may be wrong, so try to correct yourself each time
    reportAsyncErrors(getWindowId());
    if (windowId) {
      reportAsyncErrors(agentHookClearNotification(windowId));
    }
  }
}

async function getWindowId() {
  if (windowIdConfidence >= WINDOW_ID_CONFIDENCE_THRESHOLD) return;
  if (!isWindowFocused()) return;
  const newWindowId = await MacOS.getActiveWindowId();
  // if focus changed during getting window ID, its value may be unreliable
  if (!isWindowFocused()) return;
  const changed = windowId !== newWindowId;
  windowId = newWindowId;
  if (changed) {
    windowIdConfidence = 1;
    logger.info(`Window id: ${windowId}`);
    reportAsyncErrors(pushWindowId(windowId));
  } else {
    windowIdConfidence += 1;
    if (windowIdConfidence >= WINDOW_ID_CONFIDENCE_THRESHOLD) {
      logger.info(
        `Window id ${windowId} stable after ${windowIdConfidence} readings, stopping further checks`,
      );
    }
  }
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
  reportAsyncErrors(getWindowId());

  context.subscriptions.push(
    focusWindow.register(focusWindowImpl),
    listen(window.onDidChangeWindowState, windowStateChanged),
  );
}

Modules.register(activate);
