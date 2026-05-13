import * as vscode from "vscode";
import { createSpecFromType } from "./commands/createSpecFromType";
import { generatePromptFromNotes } from "./commands/generatePromptFromNotes";
import { generateReviewPrompt } from "./commands/generateReviewPrompt";
import { generateTestPlanPrompt } from "./commands/generateTestPlanPrompt";
import { openDesignNotesTemplate } from "./commands/openDesignNotesTemplate";
import { previewYaml } from "./commands/previewYaml";
import { runValidate } from "./commands/runValidate";
import { MechanicalDesignPanelProvider } from "./views/MechanicalDesignPanelProvider";

type CommandHandler = () => Promise<void>;

function registerCommand(
  context: vscode.ExtensionContext,
  command: string,
  handler: CommandHandler
): vscode.Disposable {
  return vscode.commands.registerCommand(command, async () => {
    try {
      await handler();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      vscode.window.showErrorMessage(message);
    }
  });
}

export function activate(context: vscode.ExtensionContext): void {
  const outputChannel = vscode.window.createOutputChannel("Mechanical Design AI Spec");
  const panelProvider = new MechanicalDesignPanelProvider(context);
  context.subscriptions.push(outputChannel);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(MechanicalDesignPanelProvider.viewType, panelProvider),
    vscode.window.onDidChangeActiveTextEditor(() => {
      void panelProvider.refresh();
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (event.document === vscode.window.activeTextEditor?.document) {
        void panelProvider.refresh();
      }
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("mechanicalDesignAiSpec")) {
        void panelProvider.refresh();
      }
    }),
    vscode.workspace.onDidChangeWorkspaceFolders(() => {
      void panelProvider.refresh();
    }),
    registerCommand(context, "mechanicalDesignAiSpec.openDesignNotesTemplate", () =>
      openDesignNotesTemplate(context)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.createSpecFromType", () =>
      createSpecFromType(context)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.generatePromptFromNotes", () =>
      generatePromptFromNotes(context)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.generateReviewPrompt", () =>
      generateReviewPrompt(context)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.generateTestPlanPrompt", () =>
      generateTestPlanPrompt(context)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.runValidate", () =>
      runValidate(context, outputChannel)
    ),
    registerCommand(context, "mechanicalDesignAiSpec.previewYaml", () => previewYaml(context))
  );
}

export function deactivate(): void {
  // No persistent resources to release.
}
