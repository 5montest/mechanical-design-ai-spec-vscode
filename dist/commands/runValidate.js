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
exports.runValidate = runValidate;
const node_child_process_1 = require("node:child_process");
const vscode = __importStar(require("vscode"));
const readWorkspaceFile_1 = require("../utils/readWorkspaceFile");
async function runValidate(context, outputChannel) {
    const repo = await (0, readWorkspaceFile_1.resolveSpecRepo)(context);
    outputChannel.show(true);
    outputChannel.appendLine(`Resolved mechanical-design-ai-spec: ${repo.root} (${repo.source})`);
    outputChannel.appendLine("Running npm run validate...");
    await new Promise((resolve, reject) => {
        const child = (0, node_child_process_1.exec)("npm run validate", { cwd: repo.root, windowsHide: true }, (error, stdout, stderr) => {
            if (stdout) {
                outputChannel.appendLine(stdout.trimEnd());
            }
            if (stderr) {
                outputChannel.appendLine(stderr.trimEnd());
            }
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
        child.on("error", reject);
    });
    vscode.window.showInformationMessage("mechanical-design-ai-spec validation passed.");
}
//# sourceMappingURL=runValidate.js.map