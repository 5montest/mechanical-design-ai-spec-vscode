import * as path from "node:path";
import * as vscode from "vscode";
import {
  buildPrompt,
  getActiveDocumentText,
  languageForDocument,
  openPromptDocument,
  assertLanguage
} from "../utils/promptBuilder";
import { readWorkspaceFile, resolveSpecRepo } from "../utils/readWorkspaceFile";

export async function generateTestPlanPrompt(context: vscode.ExtensionContext): Promise<void> {
  const { document, text } = getActiveDocumentText();
  assertLanguage(document, ["yaml", "json"], "Generate Test Plan Prompt");

  const repo = await resolveSpecRepo(context);
  const [basePrompt, schema] = await Promise.all([
    readWorkspaceFile(repo.root, path.join("prompts", "generate-test-plan.md")),
    readWorkspaceFile(repo.root, path.join("schema", "mechanical-design.schema.json"))
  ]);

  const prompt = buildPrompt("Generate Mechanical Design Test Plan", [
    {
      title: "Instruction Prompt",
      body: basePrompt
    },
    {
      title: "JSON Schema",
      body: schema,
      language: "json"
    },
    {
      title: `Active Design Spec (${document.uri.fsPath})`,
      body: text,
      language: languageForDocument(document)
    },
    {
      title: "Output Request",
      body:
        "Return a Markdown test plan and then YAML snippets suitable for validation.tests and validation.acceptance_criteria. Do not turn unknown acceptance criteria into confirmed values."
    }
  ]);

  await openPromptDocument(prompt, "Test plan prompt");
}
