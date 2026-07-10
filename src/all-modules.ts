/**
 * @file Side-effect imports of every extension feature module.
 *
 *   Imported by both the extension entry point and the package-json generation
 *   tool so each module's command metadata is collected, and each
 *   `Modules.register(activate)` hook is available during activation.
 */

import "./logging";
import "./debug";
import "./workspace-history";
import "./window-state";
import "./os-notification";
import "./language";
import "./color-theme";
import "./todo-completion";
