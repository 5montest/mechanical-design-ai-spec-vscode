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
exports.createSpecFromType = createSpecFromType;
const path = __importStar(require("node:path"));
const vscode = __importStar(require("vscode"));
const specGenerator_1 = require("../utils/specGenerator");
const typeTemplate_1 = require("../utils/typeTemplate");
const readWorkspaceFile_1 = require("../utils/readWorkspaceFile");
const outputTarget_1 = require("../utils/outputTarget");
async function createSpecFromType(context) {
    const repo = await (0, readWorkspaceFile_1.resolveSpecRepo)(context);
    const templates = await (0, typeTemplate_1.loadTypeTemplates)(repo.root);
    if (templates.length === 0) {
        throw new Error("No type templates found in mechanical-design-ai-spec/types.");
    }
    const picked = await vscode.window.showQuickPick(templates.map((template) => ({
        label: template.displayName,
        description: template.id,
        detail: template.description,
        template
    })), {
        placeHolder: "Select a mechanical design type"
    });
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
    const outputRoot = await (0, outputTarget_1.resolveOutputRoot)(context, repo.root);
    if (!outputRoot) {
        vscode.window.showInformationMessage("YAML設計書の作成をキャンセルしました。");
        return;
    }
    const defaultFileName = `${(0, specGenerator_1.slugifyProjectName)(projectName)}.normalized.yaml`;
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
    const spec = (0, specGenerator_1.buildSpecFromType)(picked.template, projectName.trim());
    const outputPath = await (0, specGenerator_1.writeSpecFile)(outputRoot, normalizedOutput, spec);
    const document = await vscode.workspace.openTextDocument(vscode.Uri.file(outputPath));
    await vscode.window.showTextDocument(document, { preview: false });
    vscode.window.showInformationMessage(`Created design spec: ${path.relative(outputRoot, outputPath)}`);
}
//# sourceMappingURL=createSpecFromType.js.map