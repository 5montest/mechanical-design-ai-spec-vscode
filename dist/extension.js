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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const createSpecFromType_1 = require("./commands/createSpecFromType");
const generatePromptFromNotes_1 = require("./commands/generatePromptFromNotes");
const generateReviewPrompt_1 = require("./commands/generateReviewPrompt");
const generateTestPlanPrompt_1 = require("./commands/generateTestPlanPrompt");
const openDesignNotesTemplate_1 = require("./commands/openDesignNotesTemplate");
const previewYaml_1 = require("./commands/previewYaml");
const runValidate_1 = require("./commands/runValidate");
const MechanicalDesignPanelProvider_1 = require("./views/MechanicalDesignPanelProvider");
function registerCommand(context, command, handler) {
    return vscode.commands.registerCommand(command, async () => {
        try {
            await handler();
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(message);
        }
    });
}
function activate(context) {
    const outputChannel = vscode.window.createOutputChannel("Mechanical Design AI Spec");
    const panelProvider = new MechanicalDesignPanelProvider_1.MechanicalDesignPanelProvider(context);
    context.subscriptions.push(outputChannel);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(MechanicalDesignPanelProvider_1.MechanicalDesignPanelProvider.viewType, panelProvider), vscode.window.onDidChangeActiveTextEditor(() => {
        void panelProvider.refresh();
    }), vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document === vscode.window.activeTextEditor?.document) {
            void panelProvider.refresh();
        }
    }), vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("mechanicalDesignAiSpec")) {
            void panelProvider.refresh();
        }
    }), vscode.workspace.onDidChangeWorkspaceFolders(() => {
        void panelProvider.refresh();
    }), registerCommand(context, "mechanicalDesignAiSpec.openDesignNotesTemplate", () => (0, openDesignNotesTemplate_1.openDesignNotesTemplate)(context)), registerCommand(context, "mechanicalDesignAiSpec.createSpecFromType", () => (0, createSpecFromType_1.createSpecFromType)(context)), registerCommand(context, "mechanicalDesignAiSpec.generatePromptFromNotes", () => (0, generatePromptFromNotes_1.generatePromptFromNotes)(context)), registerCommand(context, "mechanicalDesignAiSpec.generateReviewPrompt", () => (0, generateReviewPrompt_1.generateReviewPrompt)(context)), registerCommand(context, "mechanicalDesignAiSpec.generateTestPlanPrompt", () => (0, generateTestPlanPrompt_1.generateTestPlanPrompt)(context)), registerCommand(context, "mechanicalDesignAiSpec.runValidate", () => (0, runValidate_1.runValidate)(context, outputChannel)), registerCommand(context, "mechanicalDesignAiSpec.previewYaml", () => (0, previewYaml_1.previewYaml)(context)));
}
function deactivate() {
    // No persistent resources to release.
}
//# sourceMappingURL=extension.js.map