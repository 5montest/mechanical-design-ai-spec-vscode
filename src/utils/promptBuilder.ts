import * as vscode from "vscode";
import {
  assertDocumentKind,
  codeFenceLanguageForKind,
  detectDocumentKind,
  DocumentKind
} from "./detectDocumentKind";

export interface PromptSection {
  title: string;
  body: string;
  language?: string;
}

function fence(language: string | undefined, body: string): string {
  const fenceLanguage = language ?? "";
  return `\`\`\`${fenceLanguage}\n${body.trimEnd()}\n\`\`\``;
}

export function buildPrompt(title: string, sections: PromptSection[]): string {
  const parts = [`# ${title}`];

  for (const section of sections) {
    parts.push(`## ${section.title}`);
    parts.push(section.language ? fence(section.language, section.body) : section.body.trimEnd());
  }

  return `${parts.join("\n\n")}\n`;
}

export async function openPromptDocument(prompt: string, title: string): Promise<void> {
  const document = await vscode.workspace.openTextDocument({
    content: prompt,
    language: "markdown"
  });
  await vscode.window.showTextDocument(document, { preview: false });

  const shouldCopy = vscode.workspace
    .getConfiguration("mechanicalDesignAiSpec")
    .get<boolean>("copyGeneratedPromptToClipboard", true);

  if (shouldCopy) {
    await vscode.env.clipboard.writeText(prompt);
    vscode.window.showInformationMessage(`${title} generated and copied to clipboard.`);
  } else {
    vscode.window.showInformationMessage(`${title} generated.`);
  }
}

export function getActiveDocumentText(): { document: vscode.TextDocument; text: string } {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    throw new Error("No active editor.");
  }

  return {
    document: editor.document,
    text: editor.document.getText()
  };
}

export function assertLanguage(document: vscode.TextDocument, allowedLanguages: string[], purpose: string): void {
  const allowedKinds = allowedLanguages as DocumentKind[];
  const requiresMarkdown = allowedKinds.length === 1 && allowedKinds[0] === "markdown";
  const requiresYaml = allowedKinds.length === 1 && allowedKinds[0] === "yaml";
  const failureMessage = requiresMarkdown
    ? "Markdown設計メモを開いてから実行してください。"
    : requiresYaml
      ? "YAML設計書を開いてから実行してください。"
      : `${purpose} requires ${allowedLanguages.join(" or ")}.`;

  assertDocumentKind(document, allowedKinds, failureMessage);
}

export function languageForDocument(document: vscode.TextDocument): string {
  return codeFenceLanguageForKind(detectDocumentKind(document).kind);
}
