import * as path from "node:path";
import * as vscode from "vscode";
import { buildPrompt, getActiveDocumentText, openPromptDocument, assertLanguage } from "../utils/promptBuilder";
import { readWorkspaceFile, resolveSpecRepo } from "../utils/readWorkspaceFile";

export async function generatePromptFromNotes(context: vscode.ExtensionContext): Promise<void> {
  const { document, text } = getActiveDocumentText();
  assertLanguage(document, ["markdown"], "Generate Prompt from Notes");

  const repo = await resolveSpecRepo(context);
  const [basePrompt, designSpecTemplate, schema] = await Promise.all([
    readWorkspaceFile(repo.root, path.join("prompts", "fill-from-notes.md")),
    readWorkspaceFile(repo.root, path.join("templates", "design-spec.yaml")),
    readWorkspaceFile(repo.root, path.join("schema", "mechanical-design.schema.json"))
  ]);

  const prompt = buildPrompt("Fill Mechanical Design Spec from Notes", [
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
      title: "Design Spec YAML Template",
      body: designSpecTemplate,
      language: "yaml"
    },
    {
      title: `Markdown Design Notes (${document.uri.fsPath})`,
      body: text,
      language: "markdown"
    },
    {
      title: "Output Request",
      body:
        "Return a complete schema-compatible YAML design spec first, followed by a concise change summary, assumptions added, and open questions added. Do not invent confirmed values."
    }
  ]);

  await openPromptDocument(prompt, "Prompt from notes");
}
