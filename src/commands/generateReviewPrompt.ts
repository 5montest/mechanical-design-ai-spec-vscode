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

export async function generateReviewPrompt(context: vscode.ExtensionContext): Promise<void> {
  const { document, text } = getActiveDocumentText();
  assertLanguage(document, ["yaml", "json"], "Generate Review Prompt");

  const repo = await resolveSpecRepo(context);
  const [basePrompt, schema] = await Promise.all([
    readWorkspaceFile(repo.root, path.join("prompts", "review-design.md")),
    readWorkspaceFile(repo.root, path.join("schema", "mechanical-design.schema.json"))
  ]);

  const prompt = buildPrompt("Review Structured Mechanical Design", [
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
        "Return a Markdown review report. Lead with critical findings. Include evidence, impact, recommendation, missing information, open questions, suggested tests, and suggested next actions."
    }
  ]);

  await openPromptDocument(prompt, "Review prompt");
}
