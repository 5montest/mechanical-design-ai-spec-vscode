import * as path from "node:path";
import * as vscode from "vscode";
import { getActiveDocumentText, assertLanguage } from "../utils/promptBuilder";
import { yamlToHtml } from "../utils/yamlToHtml";

export async function previewYaml(context: vscode.ExtensionContext): Promise<void> {
  const { document, text } = getActiveDocumentText();
  assertLanguage(document, ["yaml"], "Preview YAML");

  const html = yamlToHtml(text);
  const title = `Preview: ${path.basename(document.uri.fsPath || "YAML")}`;
  const panel = vscode.window.createWebviewPanel(
    "mechanicalDesignAiSpecYamlPreview",
    title,
    vscode.ViewColumn.Beside,
    {
      enableScripts: false,
      localResourceRoots: [context.extensionUri]
    }
  );

  panel.webview.html = html;
}
