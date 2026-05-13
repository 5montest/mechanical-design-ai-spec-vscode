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
exports.generateTestPlanPrompt = generateTestPlanPrompt;
const path = __importStar(require("node:path"));
const promptBuilder_1 = require("../utils/promptBuilder");
const readWorkspaceFile_1 = require("../utils/readWorkspaceFile");
async function generateTestPlanPrompt(context) {
    const { document, text } = (0, promptBuilder_1.getActiveDocumentText)();
    (0, promptBuilder_1.assertLanguage)(document, ["yaml", "json"], "Generate Test Plan Prompt");
    const repo = await (0, readWorkspaceFile_1.resolveSpecRepo)(context);
    const [basePrompt, schema] = await Promise.all([
        (0, readWorkspaceFile_1.readWorkspaceFile)(repo.root, path.join("prompts", "generate-test-plan.md")),
        (0, readWorkspaceFile_1.readWorkspaceFile)(repo.root, path.join("schema", "mechanical-design.schema.json"))
    ]);
    const prompt = (0, promptBuilder_1.buildPrompt)("Generate Mechanical Design Test Plan", [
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
            language: (0, promptBuilder_1.languageForDocument)(document)
        },
        {
            title: "Output Request",
            body: "Return a Markdown test plan and then YAML snippets suitable for validation.tests and validation.acceptance_criteria. Do not turn unknown acceptance criteria into confirmed values."
        }
    ]);
    await (0, promptBuilder_1.openPromptDocument)(prompt, "Test plan prompt");
}
//# sourceMappingURL=generateTestPlanPrompt.js.map