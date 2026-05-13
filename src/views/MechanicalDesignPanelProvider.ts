import * as vscode from "vscode";
import { detectDocumentKind, ActiveDocumentInfo } from "../utils/detectDocumentKind";
import { tryResolveSpecRepo, SpecRepo } from "../utils/readWorkspaceFile";

interface ViewState {
  activeDocument: ActiveDocumentInfo;
  repo?: SpecRepo;
}

export class MechanicalDesignPanelProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "mechanicalDesignAiSpec.panel";

  private view?: vscode.WebviewView;

  public constructor(private readonly context: vscode.ExtensionContext) {}

  public async resolveWebviewView(webviewView: vscode.WebviewView): Promise<void> {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.context.extensionUri]
    };

    webviewView.webview.onDidReceiveMessage(async (message: { command?: string }) => {
      if (!message.command) {
        return;
      }

      await vscode.commands.executeCommand(message.command);
    });

    await this.refresh();
  }

  public async refresh(): Promise<void> {
    if (!this.view) {
      return;
    }

    const activeDocument = detectDocumentKind(vscode.window.activeTextEditor?.document);
    const repo = await tryResolveSpecRepo(this.context);
    const state: ViewState = { activeDocument, repo };
    this.view.webview.html = this.renderHtml(state);
  }

  private renderHtml(state: ViewState): string {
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function repoSourceLabel(source: string): string {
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
