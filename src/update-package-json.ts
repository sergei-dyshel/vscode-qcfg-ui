// all modules that define commands
import "./all-modules";

configureLogging();

import { PACKAGE_JSON_PATH } from "@sergei-dyshel/node";
import { Commands, ExtensionPackageJson } from "@sergei-dyshel/vscode";
import { configureLogging } from "@sergei-dyshel/node/logging";

const packageJson = new ExtensionPackageJson(PACKAGE_JSON_PATH);

packageJson.modify({ contributes: Commands.generatePackageJson() });

packageJson.writeIfNeeded();
