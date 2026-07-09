/**
 * @file Regenerates the `contributes` block of `package.json`.
 */

// all modules that define commands
import "./all-modules";

import { PACKAGE_JSON_PATH } from "@sergei-dyshel/node";
import { Commands, ExtensionPackageJson } from "@sergei-dyshel/vscode";

const packageJson = new ExtensionPackageJson(PACKAGE_JSON_PATH);

packageJson.modify({ contributes: Commands.generatePackageJson() });

packageJson.writeIfNeeded();
