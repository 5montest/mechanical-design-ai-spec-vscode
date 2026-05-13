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
exports.loadTypeTemplates = loadTypeTemplates;
const fs = __importStar(require("node:fs/promises"));
const path = __importStar(require("node:path"));
const yaml_1 = require("yaml");
const readWorkspaceFile_1 = require("./readWorkspaceFile");
async function loadTypeTemplates(repoRoot) {
    const typesDir = path.join(repoRoot, "types");
    const files = (await fs.readdir(typesDir))
        .filter((file) => file.endsWith(".yaml") || file.endsWith(".yml"))
        .sort();
    const templates = [];
    for (const file of files) {
        const source = await (0, readWorkspaceFile_1.readWorkspaceFile)(repoRoot, path.join("types", file));
        templates.push((0, yaml_1.parse)(source));
    }
    return templates;
}
//# sourceMappingURL=typeTemplate.js.map