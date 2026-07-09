/**
 * @file Should be imported by both extension main and the tool that updates
 *   package.json
 *
 *   Side-effect imports of every feature module so that their
 *   `Modules.register(activate)` calls are picked up during extension
 *   activation.
 */

import "./logging";
import "./debug";
import "./workspace-history";
import "./window-state";
import "./os-notification";
import "./language";
import "./color-theme";
import "./todo-completion";
