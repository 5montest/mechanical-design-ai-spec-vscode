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
exports.detectDocumentKind = detectDocumentKind;
exports.kindFromLanguageOrExtension = kindFromLanguageOrExtension;
exports.labelForKind = labelForKind;
exports.assertDocumentKind = assertDocumentKind;
exports.codeFenceLanguageForKind = codeFenceLanguageForKind;
const path = __importStar(require("node:path"));
function detectDocumentKind(document) {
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
function kindFromLanguageOrExtension(languageId, extension) {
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
function labelForKind(kind) {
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
function assertDocumentKind(document, allowedKinds, failureMessage) {
    const info = detectDocumentKind(document);
    if (!allowedKinds.includes(info.kind)) {
        throw new Error(failureMessage);
    }
}
function codeFenceLanguageForKind(kind) {
    if (kind === "json") {
        return "json";
    }
    if (kind === "markdown") {
        return "markdown";
    }
    return "yaml";
}
//# sourceMappingURL=detectDocumentKind.js.map