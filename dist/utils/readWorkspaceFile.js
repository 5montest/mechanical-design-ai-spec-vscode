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
exports.resolveSpecRepo = resolveSpecRepo;
exports.tryResolveSpecRepo = tryResolveSpecRepo;
exports.readWorkspaceFile = readWorkspaceFile;
const fs = __importStar(require("node:fs/promises"));
const path = __importStar(require("node:path"));
const vscode = __importStar(require("vscode"));
async function exists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    }
    catch {
        return false;
    }
}
async function isSpecRepo(candidate) {
    const schemaPath = path.join(candidate, "schema", "mechanical-design.schema.json");
    const promptsPath = path.join(candidate, "prompts");
    return (await exists(schemaPath)) && (await exists(promptsPath));
}
async function resolveSpecRepo(context) {
    const configuredPath = vscode.workspace
        .getConfiguration("mechanicalDesignAiSpec")
        .get("repoPath", "")
        .trim();
    if (configuredPath) {
        const resolved = path.resolve(configuredPath);
        if (await isSpecRepo(resolved)) {
            return { root: resolved, source: "mechanicalDesignAiSpec.repoPath" };
        }
        throw new Error(`Configured mechanicalDesignAiSpec.repoPath is not a mechanical-design-ai-spec repository: ${resolved}`);
    }
    for (const folder of vscode.workspace.workspaceFolders ?? []) {
        const folderPath = folder.uri.fsPath;
        if (await isSpecRepo(folderPath)) {
            return { root: folderPath, source: "workspace folder" };
        }
        const childCandidate = path.join(folderPath, "mechanical-design-ai-spec");
        if (await isSpecRepo(childCandidate)) {
            return { root: childCandidate, source: "workspace child folder" };
        }
    }
    const siblingCandidate = path.resolve(context.extensionPath, "..", "mechanical-design-ai-spec");
    if (await isSpecRepo(siblingCandidate)) {
        return { root: siblingCandidate, source: "extension sibling folder" };
    }
    throw new Error("Could not find mechanical-design-ai-spec. Set mechanicalDesignAiSpec.repoPath to the repository root.");
}
async function tryResolveSpecRepo(context) {
    try {
        return await resolveSpecRepo(context);
    }
    catch {
        return undefined;
    }
}
async function readWorkspaceFile(repoRoot, relativePath) {
    const normalizedRelative = relativePath.replace(/[\\/]+/g, path.sep);
    const resolvedRoot = path.resolve(repoRoot);
    const absolutePath = path.resolve(resolvedRoot, normalizedRelative);
    const relativeFromRoot = path.relative(resolvedRoot, absolutePath);
    if (relativeFromRoot.startsWith("..") || path.isAbsolute(relativeFromRoot)) {
        throw new Error(`Refusing to read outside repository root: ${relativePath}`);
    }
    return fs.readFile(absolutePath, "utf8");
}
//# sourceMappingURL=readWorkspaceFile.js.map