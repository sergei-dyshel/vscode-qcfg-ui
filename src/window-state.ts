import { MacOS } from "@sergei-dyshel/node";
import { asyncWait } from "@sergei-dyshel/node/async";
import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { Modules } from "@sergei-dyshel/vscode";
import {
  listen,
  reportAsyncErrors,
} from "@sergei-dyshel/vscode/error-handling";
import type { ExtensionContext, WindowState } from "vscode";
import { window } from "vscode";
import { focusWindow, getWindowId } from "vscode-qcfg/interop";

const logger = new ModuleLogger({ name: "window-state" });

let windowId: number | undefined;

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
  if (state.focused && windowId === undefined) {
    reportAsyncErrors(getInitialWindowId());
  }
}

async function getInitialWindowId() {
  if (!window.state.focused) return;
  const newWindowId = await MacOS.getActiveWindowId();
  // if focus changed during getting window ID, its value may be unreliable
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!window.state.focused) return;
  windowId = newWindowId;
  logger.info(`Current window id: ${windowId}`);
}

function activate(context: ExtensionContext) {
  reportAsyncErrors(getInitialWindowId());

  context.subscriptions.push(
    focusWindow.register(focusWindowImpl),
    getWindowId.register(() => Promise.resolve(windowId)),
    listen(window.onDidChangeWindowState, windowStateChanged),
  );
}

Modules.register(activate);
