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
exports.generatePromptFromNotes = generatePromptFromNotes;
const path = __importStar(require("node:path"));
const promptBuilder_1 = require("../utils/promptBuilder");
const readWorkspaceFile_1 = require("../utils/readWorkspaceFile");
async function generatePromptFromNotes(context) {
    const { document, text } = (0, promptBuilder_1.getActiveDocumentText)();
    (0, promptBuilder_1.assertLanguage)(document, ["markdown"], "Generate Prompt from Notes");
    const repo = await (0, readWorkspaceFile_1.resolveSpecRepo)(context);
    const [basePrompt, designSpecTemplate, schema] = await Promise.all([
        (0, readWorkspaceFile_1.readWorkspaceFile)(repo.root, path.join("prompts", "fill-from-notes.md")),
        (0, readWorkspaceFile_1.readWorkspaceFile)(repo.root, path.join("templates", "design-spec.yaml")),
        (0, readWorkspaceFile_1.readWorkspaceFile)(repo.root, path.join("schema", "mechanical-design.schema.json"))
    ]);
    const prompt = (0, promptBuilder_1.buildPrompt)("Fill Mechanical Design Spec from Notes", [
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
            body: "Return a complete schema-compatible YAML design spec first, followed by a concise change summary, assumptions added, and open questions added. Do not invent confirmed values."
        }
    ]);
    await (0, promptBuilder_1.openPromptDocument)(prompt, "Prompt from notes");
}
//# sourceMappingURL=generatePromptFromNotes.js.map