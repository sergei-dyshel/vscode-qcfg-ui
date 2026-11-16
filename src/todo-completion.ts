/**
 * @file Completion provider for code comments starting with TODO keyword.
 */

import { Modules } from "@sergei-dyshel/vscode";
import { listen } from "@sergei-dyshel/vscode/error-handling";
import { abbrevMatch } from "@sergei-dyshel/typescript/string";
// eslint-disable-next-line import/named
import { configuration } from "vscode-qcfg";
import type {
  CancellationToken,
  CompletionContext,
  CompletionItemProvider,
  ExtensionContext,
  Position,
  TextDocument,
} from "vscode";
import {
  CompletionItem,
  CompletionItemKind,
  languages,
  Range,
  SnippetString,
} from "vscode";
import {
  availableLanguageConfigs,
  getLanguageConfig,
  onLangConfigsReady,
} from "./language";

const todoConfig = configuration.todo;

function activate(context: ExtensionContext) {
  context.subscriptions.push(
    listen(onLangConfigsReady, () => {
      context.subscriptions.push(
        languages.registerCompletionItemProvider(
          availableLanguageConfigs(),
          TodoCompletion.provider,
        ),
      );
    }),
  );
}

Modules.register(activate);

// PRIVATE

/**
 * Last-word prefix at `position` on the current line.
 *
 * Duplicated from `vscode-qcfg`'s `documentUtils.getCompletionPrefix` to avoid
 * importing a single trivial helper across package boundaries.
 */
function getCompletionPrefix(
  document: TextDocument,
  position: Position,
  pattern = /(\w*)$/,
): string {
  const lineStart = position.with(undefined, 0);
  const text = document.getText(new Range(lineStart, position));
  const match = pattern.exec(text)!;
  return match[1];
}

namespace TodoCompletion {
  function createItem(label: string, snippet: string) {
    const item = new CompletionItem(label, CompletionItemKind.Snippet);
    item.insertText = new SnippetString(snippet);
    item.sortText = String.fromCodePoint(0);
    return item;
  }

  function generateItems(
    languageId: string,
    category: string,
    items: CompletionItem[],
  ) {
    const langCfg = getLanguageConfig(languageId);
    if (!langCfg) return;
    const comment = langCfg.comments;
    if (!comment) return;
    if (comment.lineComment) {
      // a language configuration may give the token as is or inside a rule object
      const token =
        typeof comment.lineComment === "string"
          ? comment.lineComment
          : comment.lineComment.comment;
      items.push(
        createItem(`${token} ${category}:`, `${token} ${category}: $0`),
      );
      return;
    }
    if (comment.blockComment) {
      const [start, end] = comment.blockComment;
      items.push(
        createItem(
          `${start} ${category}: ${end}`,
          `${start} ${category}: $0 ${end}`,
        ),
      );
    }
  }

  export const provider: CompletionItemProvider = {
    provideCompletionItems(
      document: TextDocument,
      position: Position,
      _: CancellationToken,
      __: CompletionContext,
    ): CompletionItem[] {
      const prefix = getCompletionPrefix(document, position);
      if (prefix === "") return [];
      const items: CompletionItem[] = [];
      const filtered = todoConfig.keywords
        .get()
        .filter((cat) => abbrevMatch(cat, prefix));
      for (const category of filtered)
        generateItems(document.languageId, category, items);
      return items;
    },
  };
}
