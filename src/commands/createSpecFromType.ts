import * as path from "node:path";
import * as vscode from "vscode";
import { buildSpecFromType, slugifyProjectName, writeSpecFile } from "../utils/specGenerator";
import { loadTypeTemplates } from "../utils/typeTemplate";
import { resolveSpecRepo } from "../utils/readWorkspaceFile";
import { resolveOutputRoot } from "../utils/outputTarget";

export async function createSpecFromType(context: vscode.ExtensionContext): Promise<void> {
  const repo = await resolveSpecRepo(context);
  const templates = await loadTypeTemplates(repo.root);

  if (templates.length === 0) {
    throw new Error("No type templates found in mechanical-design-ai-spec/types.");
  }

  const picked = await vscode.window.showQuickPick(
    templates.map((template) => ({
      label: template.displayName,
      description: template.id,
      detail: template.description,
      template
    })),
    {
      placeHolder: "Select a mechanical design type"
    }
  );

  if (!picked) {
    return;
  }

  const projectName = await vscode.window.showInputBox({
    title: "Project name",
    prompt: "Enter the project name for the generated YAML spec.",
    placeHolder: "my-pneumatic-servo-valve",
    validateInput: (value) => (value.trim() ? undefined : "Project name is required.")
  });

  if (!projectName) {
    return;
  }

  const outputRoot = await resolveOutputRoot(context, repo.root);
  if (!outputRoot) {
    vscode.window.showInformationMessage("YAML設計書の作成をキャンセルしました。");
    return;
  }

  const defaultFileName = `${slugifyProjectName(projectName)}.normalized.yaml`;
  const outputRelativePath = await vscode.window.showInputBox({
    title: "Output YAML path",
    prompt: `Generated YAML will be written inside this project folder: ${outputRoot}`,
    value: path.posix.join("designs", defaultFileName),
    validateInput: (value) => {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Output path is required.";
      }
      if (!trimmed.endsWith(".yaml") && !trimmed.endsWith(".yml")) {
        return "Output path must end with .yaml or .yml.";
      }
      return undefined;
    }
  });

  if (!outputRelativePath) {
    return;
  }

  const normalizedOutput = outputRelativePath.replace(/\\/g, "/");
  const spec = buildSpecFromType(picked.template, projectName.trim());
  const outputPath = await writeSpecFile(outputRoot, normalizedOutput, spec);
  const document = await vscode.workspace.openTextDocument(vscode.Uri.file(outputPath));
  await vscode.window.showTextDocument(document, { preview: false });

  vscode.window.showInformationMessage(`Created design spec: ${path.relative(outputRoot, outputPath)}`);
}
