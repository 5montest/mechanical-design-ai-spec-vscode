"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPrompt = buildPrompt;
exports.openPromptDocument = openPromptDocument;
exports.getActiveDocumentText = getActiveDocumentText;
exports.assertLanguage = assertLanguage;
exports.languageForDocument = languageForDocument;
const vscode = __importStar(require("vscode"));
const detectDocumentKind_1 = require("./detectDocumentKind");
function fence(language, body) {
    const fenceLanguage = language ?? "";
    return `\`\`\`${fenceLanguage}\n${body.trimEnd()}\n\`\`\``;
}
function buildPrompt(title, sections) {
    const parts = [`# ${title}`];
    for (const section of sections) {
        parts.push(`## ${section.title}`);
        parts.push(section.language ? fence(section.language, section.body) : section.body.trimEnd());
    }
    return `${parts.join("\n\n")}\n`;
}
async function openPromptDocument(prompt, title) {
    const document = await vscode.workspace.openTextDocument({
        content: prompt,
        language: "markdown"
    });
    await vscode.window.showTextDocument(document, { preview: false });
    const shouldCopy = vscode.workspace
        .getConfiguration("mechanicalDesignAiSpec")
        .get("copyGeneratedPromptToClipboard", true);
    if (shouldCopy) {
        await vscode.env.clipboard.writeText(prompt);
        vscode.window.showInformationMessage(`${title} generated and copied to clipboard.`);
    }
    else {
        vscode.window.showInformationMessage(`${title} generated.`);
    }
}
function getActiveDocumentText() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        throw new Error("No active editor.");
    }
    return {
        document: editor.document,
        text: editor.document.getText()
    };
}
function assertLanguage(document, allowedLanguages, purpose) {
    const allowedKinds = allowedLanguages;
    const requiresMarkdown = allowedKinds.length === 1 && allowedKinds[0] === "markdown";
    const requiresYaml = allowedKinds.length === 1 && allowedKinds[0] === "yaml";
    const failureMessage = requiresMarkdown
        ? "Markdown設計メモを開いてから実行してください。"
        : requiresYaml
            ? "YAML設計書を開いてから実行してください。"
            : `${purpose} requires ${allowedLanguages.join(" or ")}.`;
    (0, detectDocumentKind_1.assertDocumentKind)(document, allowedKinds, failureMessage);
}
function languageForDocument(document) {
    return (0, detectDocumentKind_1.codeFenceLanguageForKind)((0, detectDocumentKind_1.detectDocumentKind)(document).kind);
}
//# sourceMappingURL=promptBuilder.js.map