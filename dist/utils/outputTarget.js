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
exports.resolveOutputRoot = resolveOutputRoot;
const fs = __importStar(require("node:fs/promises"));
const path = __importStar(require("node:path"));
const vscode = __importStar(require("vscode"));
function isSameOrInside(candidate, parent) {
    const resolvedCandidate = path.resolve(candidate);
    const resolvedParent = path.resolve(parent);
    const relative = path.relative(resolvedParent, resolvedCandidate);
    return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}
async function ensureDirectory(directoryPath) {
    const resolved = path.resolve(directoryPath);
    await fs.mkdir(resolved, { recursive: true });
    return resolved;
}
function isUsableProjectFolder(folderPath, specRepoRoot, extensionPath) {
    return !isSameOrInside(folderPath, specRepoRoot) && !isSameOrInside(folderPath, extensionPath);
}
async function resolveOutputRoot(context, specRepoRoot) {
    const configuredPath = vscode.workspace
        .getConfiguration("mechanicalDesignAiSpec")
        .get("outputRootPath", "")
        .trim();
    if (configuredPath) {
        return ensureDirectory(configuredPath);
    }
    const activeDocument = vscode.window.activeTextEditor?.document;
    if (activeDocument && activeDocument.uri.scheme === "file") {
        const activeFolder = vscode.workspace.getWorkspaceFolder(activeDocument.uri);
        if (activeFolder &&
            isUsableProjectFolder(activeFolder.uri.fsPath, specRepoRoot, context.extensionPath)) {
            return activeFolder.uri.fsPath;
        }
    }
    const workspaceFolders = vscode.workspace.workspaceFolders ?? [];
    const projectFolders = workspaceFolders.filter((folder) => isUsableProjectFolder(folder.uri.fsPath, specRepoRoot, context.extensionPath));
    if (projectFolders.length === 1) {
        return projectFolders[0].uri.fsPath;
    }
    if (projectFolders.length > 1) {
        const picked = await vscode.window.showQuickPick(projectFolders.map((folder) => ({
            label: folder.name,
            description: folder.uri.fsPath,
            folder
        })), {
            placeHolder: "YAML設計書を作成するプロジェクトフォルダを選んでください"
        });
        return picked?.folder.uri.fsPath;
    }
    const selected = await vscode.window.showOpenDialog({
        canSelectFiles: false,
        canSelectFolders: true,
        canSelectMany: false,
        openLabel: "このフォルダにYAML設計書を作成する",
        title: "YAML設計書の出力先プロジェクトフォルダを選択"
    });
    return selected?.[0]?.fsPath;
}
//# sourceMappingURL=outputTarget.js.map