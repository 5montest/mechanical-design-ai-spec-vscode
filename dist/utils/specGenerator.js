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
exports.slugifyProjectName = slugifyProjectName;
exports.buildSpecFromType = buildSpecFromType;
exports.writeSpecFile = writeSpecFile;
const fs = __importStar(require("node:fs/promises"));
const path = __importStar(require("node:path"));
const yaml_1 = require("yaml");
function today() {
    return new Date().toISOString().slice(0, 10);
}
function slugifyProjectName(projectName) {
    return projectName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/g, "-")
        .replace(/^-+|-+$/g, "") || "new-design";
}
function buildSpecFromType(template, projectName) {
    const assumptions = template.default_assumptions.map((statement, index) => ({
        id: `A-${String(index + 1).padStart(3, "0")}`,
        statement,
        confidence: "medium",
        source: `type template: ${template.id}`,
        status: "assumed",
        related_fields: ["project", "requirements", "validation"]
    }));
    const risks = template.default_risks.map((risk, index) => ({
        id: `R-${String(index + 1).padStart(3, "0")}`,
        title: risk.title,
        severity: risk.severity,
        likelihood: risk.likelihood,
        description: risk.description,
        mitigation: risk.mitigation,
        related_requirements: []
    }));
    const openQuestions = template.default_open_questions.map((question, index) => ({
        id: `Q-${String(index + 1).padStart(3, "0")}`,
        question: question.question,
        priority: question.priority,
        owner: "designer",
        status: "open",
        context: question.context
    }));
    const tests = template.default_validation_tests.map((test, index) => ({
        id: `T-${String(index + 1).padStart(3, "0")}`,
        name: test.name,
        purpose: test.purpose,
        conditions: test.conditions,
        measurement_items: test.measurement_items,
        fixtures_and_sensors: test.fixtures_and_sensors,
        acceptance_criteria: test.acceptance_criteria,
        related_risks: test.related_risks,
        notes: "Generated from design type template. Update conditions and acceptance criteria before final review."
    }));
    return {
        project: {
            name: projectName,
            summary: template.default_project_summary,
            purpose: "Generated from a design type template. Replace this with the actual design purpose.",
            target_users: template.default_sections.target_users,
            status: template.default_sections.project_status
        },
        design_intent: {
            priorities: [
                {
                    item: "Clarify design intent",
                    rank: 1,
                    reason: "Generated template should be refined into project-specific priorities."
                }
            ],
            non_goals: ["Not a finalized production design until assumptions and open questions are resolved."],
            assumptions
        },
        requirements: {
            performance: [],
            constraints: [],
            environment: []
        },
        components: {
            actuators: [],
            sensors: [],
            mechanisms: [],
            controller: {
                id: "CTRL-001",
                name: "Controller or control method",
                type: "TBD",
                role: "Define control hardware or manual control method.",
                model: "TBD",
                quantity: null,
                specs: {},
                notes: "Update after selecting controller or control approach."
            },
            power: {
                id: "PWR-001",
                name: "Power or energy source",
                type: "TBD",
                role: "Define electrical, pneumatic, hydraulic, or manual power source.",
                model: "TBD",
                quantity: null,
                specs: {},
                notes: "Update after selecting power source."
            }
        },
        mechanical_parameters: {
            dimensions: [],
            materials: [],
            tolerances: [],
            surface_finish: []
        },
        control: {
            control_method: template.default_sections.control_method,
            feedback: template.default_sections.feedback,
            sampling_rate_hz: null
        },
        risks,
        validation: {
            tests,
            acceptance_criteria: [
                {
                    id: "AC-001",
                    criterion: "Project-specific acceptance criteria must be defined before validation.",
                    related_tests: tests.map((test) => test.id)
                }
            ]
        },
        open_questions: openQuestions,
        review_findings: [
            {
                id: "F-001",
                severity: "info",
                title: "Generated from design type template",
                description: `This spec was generated from the ${template.id} type template and still needs project-specific values.`,
                evidence: "type template defaults",
                impact: "The generated file is useful as a starting point, not as a confirmed design specification.",
                recommendation: "Fill confirmed values, keep assumptions separate, and resolve open questions.",
                status: "open"
            }
        ],
        change_log: [
            {
                date: today(),
                author: "Mechanical Design AI Spec VS Code Extension",
                summary: `Generated initial normalized YAML from type template: ${template.id}.`
            }
        ]
    };
}
async function writeSpecFile(repoRoot, outputRelativePath, spec) {
    const resolvedRoot = path.resolve(repoRoot);
    const outputPath = path.resolve(resolvedRoot, outputRelativePath);
    const relativeFromRoot = path.relative(resolvedRoot, outputPath);
    if (relativeFromRoot.startsWith("..") || path.isAbsolute(relativeFromRoot)) {
        throw new Error(`Refusing to write outside repository root: ${outputRelativePath}`);
    }
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    try {
        await fs.access(outputPath);
        throw new Error(`Output file already exists: ${relativeFromRoot}`);
    }
    catch (error) {
        if (error instanceof Error && !("code" in error)) {
            throw error;
        }
        if (typeof error === "object" && error && "code" in error && error.code !== "ENOENT") {
            throw error;
        }
    }
    const yaml = (0, yaml_1.stringify)(spec, { lineWidth: 0 });
    await fs.writeFile(outputPath, yaml, "utf8");
    return outputPath;
}
//# sourceMappingURL=specGenerator.js.map