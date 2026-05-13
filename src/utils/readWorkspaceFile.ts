import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as vscode from "vscode";

export interface SpecRepo {
  root: string;
  source: string;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function isSpecRepo(candidate: string): Promise<boolean> {
  const schemaPath = path.join(candidate, "schema", "mechanical-design.schema.json");
  const promptsPath = path.join(candidate, "prompts");
  return (await exists(schemaPath)) && (await exists(promptsPath));
}

export async function resolveSpecRepo(context: vscode.ExtensionContext): Promise<SpecRepo> {
  const configuredPath = vscode.workspace
    .getConfiguration("mechanicalDesignAiSpec")
    .get<string>("repoPath", "")
    .trim();

  if (configuredPath) {
    const resolved = path.resolve(configuredPath);
    if (await isSpecRepo(resolved)) {
      return { root: resolved, source: "mechanicalDesignAiSpec.repoPath" };
    }

    throw new Error(
      `Configured mechanicalDesignAiSpec.repoPath is not a mechanical-design-ai-spec repository: ${resolved}`
    );
  }

  for (const folder of vscode.workspace.workspaceFolders ?? []) {
    const folderPath = folder.uri.fsPath;
    if (await isSpecRepo(folderPath)) {
      return { root: folderPath, source: "workspace folder" };
    }

    const childCandidate = path.join(folderPath, "mechanical-design-ai-spec");
    if (await isSpecRepo(childCandidate)) {
      return { root: childCandidate, source: "workspace child folder" };
    }
  }

  const siblingCandidate = path.resolve(context.extensionPath, "..", "mechanical-design-ai-spec");
  if (await isSpecRepo(siblingCandidate)) {
    return { root: siblingCandidate, source: "extension sibling folder" };
  }

  throw new Error(
    "Could not find mechanical-design-ai-spec. Set mechanicalDesignAiSpec.repoPath to the repository root."
  );
}

export async function tryResolveSpecRepo(context: vscode.ExtensionContext): Promise<SpecRepo | undefined> {
  try {
    return await resolveSpecRepo(context);
  } catch {
    return undefined;
  }
}

export async function readWorkspaceFile(repoRoot: string, relativePath: string): Promise<string> {
  const normalizedRelative = relativePath.replace(/[\\/]+/g, path.sep);
  const resolvedRoot = path.resolve(repoRoot);
  const absolutePath = path.resolve(resolvedRoot, normalizedRelative);
  const relativeFromRoot = path.relative(resolvedRoot, absolutePath);

  if (relativeFromRoot.startsWith("..") || path.isAbsolute(relativeFromRoot)) {
    throw new Error(`Refusing to read outside repository root: ${relativePath}`);
  }

  return fs.readFile(absolutePath, "utf8");
}
