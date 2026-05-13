import * as fs from "node:fs/promises";
import * as path from "node:path";
import { parse } from "yaml";
import { readWorkspaceFile } from "./readWorkspaceFile";

export interface TypeRisk {
  title: string;
  severity: "low" | "medium" | "high" | "critical" | "unknown";
  likelihood: "low" | "medium" | "high" | "unknown";
  description: string;
  mitigation: string;
}

export interface TypeOpenQuestion {
  question: string;
  priority: "low" | "medium" | "high" | "critical";
  context: string;
}

export interface TypeValidationTest {
  name: string;
  purpose: string;
  conditions: string[];
  measurement_items: string[];
  fixtures_and_sensors: string[];
  acceptance_criteria: string[];
  related_risks: string[];
}

export interface DesignTypeTemplate {
  id: string;
  displayName: string;
  description: string;
  default_project_summary: string;
  default_sections: {
    project_status: string;
    target_users: string[];
    control_method: string;
    feedback: string[];
  };
  default_assumptions: string[];
  default_risks: TypeRisk[];
  default_open_questions: TypeOpenQuestion[];
  default_validation_tests: TypeValidationTest[];
  recommended_review_points: string[];
}

export async function loadTypeTemplates(repoRoot: string): Promise<DesignTypeTemplate[]> {
  const typesDir = path.join(repoRoot, "types");
  const files = (await fs.readdir(typesDir))
    .filter((file) => file.endsWith(".yaml") || file.endsWith(".yml"))
    .sort();

  const templates: DesignTypeTemplate[] = [];
  for (const file of files) {
    const source = await readWorkspaceFile(repoRoot, path.join("types", file));
    templates.push(parse(source) as DesignTypeTemplate);
  }

  return templates;
}
