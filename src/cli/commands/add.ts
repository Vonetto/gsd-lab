import { Command } from "commander";
import inquirer from "inquirer";
import { createIdea } from "../../db/index";
import { normalizeTags } from "../../core/idea";
import { ricePrompt } from "../utils/rice";

export function registerAddCommand(program: Command): void {
  program
    .command("add")
    .description("Add a new idea (interactive)")
    .action(async () => {
      const answers = await inquirer.prompt([
        {
          name: "title",
          message: "Title:",
          type: "input",
          validate: (v: string) => (v.trim().length > 0 ? true : "Title is required"),
        },
        {
          name: "description",
          message: "Description (optional):",
          type: "input",
        },
        {
          name: "tags",
          message: "Tags (comma separated):",
          type: "input",
        },
        ricePrompt("reach", "Reach (1-5):"),
        ricePrompt("impact", "Impact (1-5):"),
        ricePrompt("confidence", "Confidence (1-5):"),
        ricePrompt("effort", "Effort (1-5):"),
      ]);

      const idea = createIdea({
        title: answers.title,
        description: answers.description || null,
        tags: normalizeTags(answers.tags),
        reach: Number(answers.reach),
        impact: Number(answers.impact),
        confidence: Number(answers.confidence),
        effort: Number(answers.effort),
      });

      console.log(`Created idea ${idea.id} (score ${idea.score})`);
    });
}
