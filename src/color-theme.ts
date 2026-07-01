/**
 * @file Color theme related.
 */

import { Commands, Modules, StringQuickPick } from "@sergei-dyshel/vscode";
import type { ExtensionContext } from "vscode";
import { Uri, window } from "vscode";
import { baseCommandsMetadata } from "./common";
import { colorThemeFiles, onLangConfigsReady } from "./language";

@Commands.Global({
  ...baseCommandsMetadata,
  nameInfix: "colors",
})
export class ColorThemeInspectCommands {
  @Commands.GlobalCommand({ title: "Open color theme file" })
  static async inspect() {
    await langConfigsReady;
    const qp = new StringQuickPick(Object.keys(colorThemeFiles));
    qp.options.title = "Select theme";
    const theme = await qp.select();
    if (theme) {
      await window.showTextDocument(Uri.file(colorThemeFiles[theme]!));
    }
  }
}

// PRIVATE

let langConfigsReady: Promise<void> = new Promise<void>(() => {
  // Replaced in activate() with a promise tied to onLangConfigsReady.
});

function activate(context: ExtensionContext) {
  langConfigsReady = new Promise<void>((resolve) => {
    const listener = onLangConfigsReady(() => {
      listener.dispose();
      resolve();
    });
    context.subscriptions.push(listener);
  });
}

Modules.register(activate);
