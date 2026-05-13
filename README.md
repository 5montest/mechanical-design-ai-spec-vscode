# Mechanical Design AI Spec VS Code Extension

VS Code上で `mechanical-design-ai-spec` リポジトリを扱うためのMVP拡張です。

この拡張はAIを直接実行しません。OpenAI API、ChatGPT、Codex、Claude Codeなどへの外部API呼び出しも行いません。役割は、AIに貼り付けるためのプロンプト生成、TypeからのYAMLひな形生成、schema検証、YAMLプレビューです。

## Side Bar GUI

Activity Barの `Mechanical Design AI Spec` を開くと、専用Side Barが表示されます。

表示される情報:

- 現在開いているファイル名
- ファイル種別: Markdown / YAML / JSON / その他
- `mechanical-design-ai-spec` リポジトリの検出状態
- 次に使える操作の説明

ボタン:

- `Open Design Notes Template`
- `Create Spec from Type`
- `Generate YAML Prompt from Current Notes`
- `Generate Review Prompt from Current YAML`
- `Generate Test Plan Prompt from Current YAML`
- `Run Validate`
- `Preview Current YAML`

Markdownでない場合はMarkdown向け操作が無効になり、YAMLでない場合はYAML向け操作が無効になります。

## Typeから設計書テンプレートを作る

`Create Spec from Type` を押すと、以下の流れでYAML設計書を生成できます。

1. 設計Typeを選ぶ
2. プロジェクト名を入力する
3. 出力ファイル名を確認する
4. 現在のプロジェクトフォルダに `designs/<project-name>.normalized.yaml` が作成される
5. 生成されたYAMLが自動で開く

Type定義は本体リポジトリの `types/*.yaml` から読み込みます。
生成YAMLは本体リポジトリではなく、現在のworkspace/project側に保存されます。出力先を固定したい場合は `mechanicalDesignAiSpec.outputRootPath` を設定してください。

初期対応Type:

- `generic-mechanical-design`
- `pneumatic-servo-valve`
- `simple-gripper`
- `electric-actuator`
- `linkage-mechanism`

## MarkdownメモからYAML化プロンプトを作る

Markdown設計メモを開いた状態で `Generate YAML Prompt from Current Notes` を押すと、以下を組み合わせた完成プロンプトを新しいMarkdownエディタに生成します。

- `prompts/fill-from-notes.md`
- `templates/design-spec.yaml`
- `schema/mechanical-design.schema.json`
- 現在開いているMarkdownメモ

生成プロンプトは既定でクリップボードにもコピーされます。

## YAMLからレビュー用プロンプトを作る

YAML設計書を開いた状態で `Generate Review Prompt from Current YAML` を押すと、AIレビュー用プロンプトを生成します。

`Generate Test Plan Prompt from Current YAML` では、試験計画生成用プロンプトを生成します。

## YAMLプレビュー

YAML設計書を開いた状態で `Preview Current YAML` を押すと、ローカルWebviewで人間向けHTMLプレビューを表示します。外部リソースや外部通信は使いません。

## Validate

`Run Validate` を押すと、解決された `mechanical-design-ai-spec` リポジトリで以下を実行します。

```bash
npm run validate
```

結果は `Mechanical Design AI Spec` Output Channelに表示されます。

## repoPath設定

通常は自動検出されます。検出順は以下です。

1. `mechanicalDesignAiSpec.repoPath`
2. 開いているworkspace
3. workspace直下の `mechanical-design-ai-spec`
4. 拡張ディレクトリの sibling `../mechanical-design-ai-spec`

自動検出できない場合は、VS Code Settingsで以下を設定してください。

```json
{
  "mechanicalDesignAiSpec.repoPath": "C:\\Users\\nat-maeda\\Documents\\common_project\\mechanical-design-ai-spec"
}
```

## outputRootPath設定

Typeから生成したYAMLの保存先を固定したい場合は、VS Code Settingsで以下を設定してください。

```json
{
  "mechanicalDesignAiSpec.outputRootPath": "C:\\Users\\nat-maeda\\Documents\\my-mechanical-project"
}
```

未設定の場合は、現在開いているファイルが属するworkspace folderを優先します。`mechanical-design-ai-spec` 本体リポジトリや拡張開発フォルダは出力先候補から除外します。候補が決められない場合は、保存先フォルダを選択するダイアログを表示します。

## Command Palette

Side Bar GUIを追加していますが、既存のCommand Paletteコマンドも引き続き使えます。

## Development

```bash
npm install
npm run compile
```

Open this folder in VS Code and run `F5` to launch an Extension Development Host.
