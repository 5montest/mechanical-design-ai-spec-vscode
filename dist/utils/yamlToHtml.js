"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.yamlToHtml = yamlToHtml;
const yaml_1 = require("yaml");
function escapeHtml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function renderValue(value, depth = 0) {
    if (Array.isArray(value)) {
        if (value.length === 0) {
            return '<span class="empty">[]</span>';
        }
        return `<ol>${value.map((item) => `<li>${renderValue(item, depth + 1)}</li>`).join("")}</ol>`;
    }
    if (value && typeof value === "object") {
        const entries = Object.entries(value);
        if (entries.length === 0) {
            return '<span class="empty">{}</span>';
        }
        const rows = entries
            .map(([key, item]) => {
            const keyHtml = escapeHtml(key);
            return `<tr><th>${keyHtml}</th><td>${renderValue(item, depth + 1)}</td></tr>`;
        })
            .join("");
        return `<table class="depth-${Math.min(depth, 4)}">${rows}</table>`;
    }
    if (value === null || value === undefined) {
        return '<span class="null">null</span>';
    }
    if (typeof value === "number" || typeof value === "boolean") {
        return `<span class="scalar">${String(value)}</span>`;
    }
    return `<span class="string">${escapeHtml(String(value))}</span>`;
}
function yamlToHtml(yamlText) {
    const document = (0, yaml_1.parseDocument)(yamlText, { prettyErrors: true });
    if (document.errors.length > 0) {
        const message = document.errors.map((error) => error.message).join("\n");
        throw new Error(`YAML parse error:\n${message}`);
    }
    const data = document.toJSON();
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mechanical Design YAML Preview</title>
  <style>
    body {
      font-family: var(--vscode-font-family);
      color: var(--vscode-editor-foreground);
      background: var(--vscode-editor-background);
      padding: 20px;
      line-height: 1.45;
    }
    h1 {
      font-size: 20px;
      margin: 0 0 16px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
      border: 1px solid var(--vscode-panel-border);
    }
    th,
    td {
      vertical-align: top;
      border: 1px solid var(--vscode-panel-border);
      padding: 6px 8px;
    }
    th {
      width: 220px;
      text-align: left;
      color: var(--vscode-symbolIcon-propertyForeground);
      background: var(--vscode-editorWidget-background);
      font-weight: 600;
    }
    ol {
      margin: 0;
      padding-left: 22px;
    }
    li + li {
      margin-top: 4px;
    }
    .string {
      white-space: pre-wrap;
    }
    .null,
    .empty {
      color: var(--vscode-descriptionForeground);
      font-style: italic;
    }
    .scalar {
      color: var(--vscode-debugTokenExpression-number);
    }
  </style>
</head>
<body>
  <h1>Mechanical Design YAML Preview</h1>
  ${renderValue(data)}
</body>
</html>`;
}
//# sourceMappingURL=yamlToHtml.js.map