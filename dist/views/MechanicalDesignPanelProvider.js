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
exports.MechanicalDesignPanelProvider = void 0;
const vscode = __importStar(require("vscode"));
const detectDocumentKind_1 = require("../utils/detectDocumentKind");
const readWorkspaceFile_1 = require("../utils/readWorkspaceFile");
class MechanicalDesignPanelProvider {
    constructor(context) {
        this.context = context;
    }
    async resolveWebviewView(webviewView) {
        this.view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.context.extensionUri]
        };
        webviewView.webview.onDidReceiveMessage(async (message) => {
            if (!message.command) {
                return;
            }
            await vscode.commands.executeCommand(message.command);
        });
        await this.refresh();
    }
    async refresh() {
        if (!this.view) {
            return;
        }
        const activeDocument = (0, detectDocumentKind_1.detectDocumentKind)(vscode.window.activeTextEditor?.document);
        const repo = await (0, readWorkspaceFile_1.tryResolveSpecRepo)(this.context);
        const state = { activeDocument, repo };
        this.view.webview.html = this.renderHtml(state);
    }
    renderHtml(state) {
        const nonce = String(Date.now());
        const repoStatus = state.repo
            ? `${escapeHtml(repoSourceLabel(state.repo.source))}: ${escapeHtml(state.repo.root)}`
            : "未検出";
        const repoFound = Boolean(state.repo);
        const isMarkdown = state.activeDocument.kind === "markdown";
        const isYaml = state.activeDocument.kind === "yaml";
        return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mechanical Design AI Spec</title>
  <style>
    body {
      color: var(--vscode-foreground);
      background: var(--vscode-sideBar-background);
      font-family: var(--vscode-font-family);
      padding: 12px;
      line-height: 1.45;
    }
    h1 {
      font-size: 16px;
      margin: 0 0 12px;
    }
    h2 {
      font-size: 13px;
      margin: 18px 0 8px;
      color: var(--vscode-descriptionForeground);
      text-transform: uppercase;
      letter-spacing: 0;
    }
    .status {
      border: 1px solid var(--vscode-panel-border);
      padding: 8px;
      margin-bottom: 10px;
      background: var(--vscode-editorWidget-background);
    }
    .row {
      margin-bottom: 6px;
      word-break: break-word;
    }
    .label {
      color: var(--vscode-descriptionForeground);
      display: block;
      font-size: 11px;
    }
    .value {
      font-weight: 600;
    }
    .hint {
      color: var(--vscode-descriptionForeground);
      font-size: 12px;
      margin: 8px 0;
    }
    button {
      width: 100%;
      display: block;
      margin: 7px 0;
      padding: 7px 8px;
      color: var(--vscode-button-foreground);
      background: var(--vscode-button-background);
      border: 1px solid var(--vscode-button-border, transparent);
      cursor: pointer;
      text-align: left;
      border-radius: 2px;
    }
    button:hover:not(:disabled) {
      background: var(--vscode-button-hoverBackground);
    }
    button:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }
    .warning {
      color: var(--vscode-editorWarning-foreground);
      font-size: 12px;
      margin: 6px 0;
    }
  </style>
</head>
<body>
  <h1>Mechanical Design AI Spec</h1>

  <div class="status">
    <div class="row">
      <span class="label">現在のファイル</span>
      <span class="value">${escapeHtml(state.activeDocument.fileName)}</span>
    </div>
    <div class="row">
      <span class="label">ファイル種別</span>
      <span class="value">${escapeHtml(state.activeDocument.kindLabel)}</span>
    </div>
    <div class="row">
      <span class="label">Specリポジトリ</span>
      <span class="value">${repoStatus}</span>
    </div>
  </div>

  <p class="hint">まず設計Typeを選んで、現在のプロジェクトフォルダにYAML設計書のひな形を作れます。</p>
  <p class="hint">Type定義やプロンプトはSpecリポジトリから読みますが、生成YAMLはSpecリポジトリには保存しません。</p>
  <p class="hint">この拡張自体はAIを実行しません。生成されたプロンプトをCodex / ChatGPT等に貼り付けてください。</p>

  ${repoFound ? "" : '<p class="warning">mechanicalDesignAiSpec.repoPath を設定してください。</p>'}
  ${isMarkdown ? "" : '<p class="warning">Markdownファイルを開いてください。</p>'}
  ${isYaml ? "" : '<p class="warning">YAMLファイルを開いてください。</p>'}

  <h2>はじめる</h2>
  <button data-command="mechanicalDesignAiSpec.openDesignNotesTemplate" ${repoFound ? "" : "disabled"}>
    設計メモテンプレートを開く
  </button>
  <button data-command="mechanicalDesignAiSpec.createSpecFromType" ${repoFound ? "" : "disabled"}>
    TypeからYAML設計書を作る
  </button>

  <h2>AI用プロンプト</h2>
  <button data-command="mechanicalDesignAiSpec.generatePromptFromNotes" ${repoFound && isMarkdown ? "" : "disabled"}>
    現在のMarkdownメモからYAML化プロンプトを作る
  </button>
  <button data-command="mechanicalDesignAiSpec.generateReviewPrompt" ${repoFound && isYaml ? "" : "disabled"}>
    現在のYAMLからレビュー用プロンプトを作る
  </button>
  <button data-command="mechanicalDesignAiSpec.generateTestPlanPrompt" ${repoFound && isYaml ? "" : "disabled"}>
    現在のYAMLから試験計画プロンプトを作る
  </button>

  <h2>ローカルツール</h2>
  <button data-command="mechanicalDesignAiSpec.runValidate" ${repoFound ? "" : "disabled"}>
    schema検証を実行する
  </button>
  <button data-command="mechanicalDesignAiSpec.previewYaml" ${isYaml ? "" : "disabled"}>
    現在のYAMLをプレビューする
  </button>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    document.querySelectorAll('button[data-command]').forEach((button) => {
      button.addEventListener('click', () => {
        if (button.disabled) return;
        vscode.postMessage({ command: button.dataset.command });
      });
    });
  </script>
</body>
</html>`;
    }
}
exports.MechanicalDesignPanelProvider = MechanicalDesignPanelProvider;
MechanicalDesignPanelProvider.viewType = "mechanicalDesignAiSpec.panel";
function escapeHtml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function repoSourceLabel(source) {
    switch (source) {
        case "mechanicalDesignAiSpec.repoPath":
            return "repoPath設定済み";
        case "workspace folder":
        case "workspace child folder":
            return "workspaceから自動検出";
        case "extension sibling folder":
            return "siblingから自動検出";
        default:
            return source;
    }
}
//# sourceMappingURL=MechanicalDesignPanelProvider.js.map