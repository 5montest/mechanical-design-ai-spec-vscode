import * as path from "node:path";
import * as vscode from "vscode";
import { readWorkspaceFile, resolveSpecRepo } from "../utils/readWorkspaceFile";

export async function openDesignNotesTemplate(context: vscode.ExtensionContext): Promise<void> {
  const repo = await resolveSpecRepo(context);
  const template = await readWorkspaceFile(repo.root, path.join("templates", "design-notes.md"));
  const document = await vscode.workspace.openTextDocument({
    content: template,
    language: "markdown"
  });

  await vscode.window.showTextDocument(document, { preview: false });
  vscode.window.showInformationMessage("Design notes template opened.");
}
