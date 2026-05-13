import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as vscode from "vscode";

function isSameOrInside(candidate: string, parent: string): boolean {
  const resolvedCandidate = path.resolve(candidate);
  const resolvedParent = path.resolve(parent);
  const relative = path.relative(resolvedParent, resolvedCandidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

async function ensureDirectory(directoryPath: string): Promise<string> {
  const resolved = path.resolve(directoryPath);
  await fs.mkdir(resolved, { recursive: true });
  return resolved;
}

function isUsableProjectFolder(folderPath: string, specRepoRoot: string, extensionPath: string): boolean {
  return !isSameOrInside(folderPath, specRepoRoot) && !isSameOrInside(folderPath, extensionPath);
}

export async function resolveOutputRoot(
  context: vscode.ExtensionContext,
  specRepoRoot: string
): Promise<string | undefined> {
  const configuredPath = vscode.workspace
    .getConfiguration("mechanicalDesignAiSpec")
    .get<string>("outputRootPath", "")
    .trim();

  if (configuredPath) {
    return ensureDirectory(configuredPath);
  }

  const activeDocument = vscode.window.activeTextEditor?.document;
  if (activeDocument && activeDocument.uri.scheme === "file") {
    const activeFolder = vscode.workspace.getWorkspaceFolder(activeDocument.uri);
    if (
      activeFolder &&
      isUsableProjectFolder(activeFolder.uri.fsPath, specRepoRoot, context.extensionPath)
    ) {
      return activeFolder.uri.fsPath;
    }
  }

  const workspaceFolders = vscode.workspace.workspaceFolders ?? [];
  const projectFolders = workspaceFolders.filter((folder) =>
    isUsableProjectFolder(folder.uri.fsPath, specRepoRoot, context.extensionPath)
  );

  if (projectFolders.length === 1) {
    return projectFolders[0].uri.fsPath;
  }

  if (projectFolders.length > 1) {
    const picked = await vscode.window.showQuickPick(
      projectFolders.map((folder) => ({
        label: folder.name,
        description: folder.uri.fsPath,
        folder
      })),
      {
        placeHolder: "YAML設計書を作成するプロジェクトフォルダを選んでください"
      }
    );

    return picked?.folder.uri.fsPath;
  }

  const selected = await vscode.window.showOpenDialog({
    canSelectFiles: false,
    canSelectFolders: true,
    canSelectMany: false,
    openLabel: "このフォルダにYAML設計書を作成する",
    title: "YAML設計書の出力先プロジェクトフォルダを選択"
  });

  return selected?.[0]?.fsPath;
}
