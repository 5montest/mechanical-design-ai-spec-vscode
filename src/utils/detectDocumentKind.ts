import * as path from "node:path";
import * as vscode from "vscode";

export type DocumentKind = "markdown" | "yaml" | "json" | "other";

export interface ActiveDocumentInfo {
  fileName: string;
  fsPath: string;
  languageId: string;
  kind: DocumentKind;
  kindLabel: string;
}

export function detectDocumentKind(document: vscode.TextDocument | undefined): ActiveDocumentInfo {
  if (!document) {
    return {
      fileName: "No active file",
      fsPath: "",
      languageId: "",
      kind: "other",
      kindLabel: "その他"
    };
  }

  const fsPath = document.uri.scheme === "file" ? document.uri.fsPath : document.uri.toString();
  const fileName = fsPath ? path.basename(fsPath) : document.fileName || "Untitled";
  const ext = path.extname(fileName).toLowerCase();
  const languageId = document.languageId;
  const kind = kindFromLanguageOrExtension(languageId, ext);

  return {
    fileName,
    fsPath,
    languageId,
    kind,
    kindLabel: labelForKind(kind)
  };
}

export function kindFromLanguageOrExtension(languageId: string, extension: string): DocumentKind {
  if (languageId === "markdown" || extension === ".md" || extension === ".markdown") {
    return "markdown";
  }

  if (languageId === "yaml" || extension === ".yaml" || extension === ".yml") {
    return "yaml";
  }

  if (languageId === "json" || extension === ".json") {
    return "json";
  }

  return "other";
}

export function labelForKind(kind: DocumentKind): string {
  switch (kind) {
    case "markdown":
      return "Markdown";
    case "yaml":
      return "YAML";
    case "json":
      return "JSON";
    default:
      return "その他";
  }
}

export function assertDocumentKind(
  document: vscode.TextDocument,
  allowedKinds: DocumentKind[],
  failureMessage: string
): void {
  const info = detectDocumentKind(document);
  if (!allowedKinds.includes(info.kind)) {
    throw new Error(failureMessage);
  }
}

export function codeFenceLanguageForKind(kind: DocumentKind): string {
  if (kind === "json") {
    return "json";
  }
  if (kind === "markdown") {
    return "markdown";
  }
  return "yaml";
}
