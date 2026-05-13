import { exec } from "node:child_process";
import * as vscode from "vscode";
import { resolveSpecRepo } from "../utils/readWorkspaceFile";

export async function runValidate(
  context: vscode.ExtensionContext,
  outputChannel: vscode.OutputChannel
): Promise<void> {
  const repo = await resolveSpecRepo(context);
  outputChannel.show(true);
  outputChannel.appendLine(`Resolved mechanical-design-ai-spec: ${repo.root} (${repo.source})`);
  outputChannel.appendLine("Running npm run validate...");

  await new Promise<void>((resolve, reject) => {
    const child = exec("npm run validate", { cwd: repo.root, windowsHide: true }, (error, stdout, stderr) => {
      if (stdout) {
        outputChannel.appendLine(stdout.trimEnd());
      }
      if (stderr) {
        outputChannel.appendLine(stderr.trimEnd());
      }

      if (error) {
        reject(error);
        return;
      }

      resolve();
    });

    child.on("error", reject);
  });

  vscode.window.showInformationMessage("mechanical-design-ai-spec validation passed.");
}
