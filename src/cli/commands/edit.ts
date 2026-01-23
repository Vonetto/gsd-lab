import { Command } from "commander";
import inquirer from "inquirer";
import { getIdeaById, resolveIdeaId, updateIdea } from "../../db/index";
import { normalizeTags } from "../../core/idea";
import { ricePrompt } from "../utils/rice";

export function registerEditCommand(program: Command): void {
  program
    .command("edit <id>")
    .description("Edit an idea by id")
    .action(async (id: string) => {
      let resolvedId: string;
      try {
        resolvedId = resolveIdeaId(id);
      } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
        process.exit(1);
        return;
      }

      const existing = getIdeaById(resolvedId);
      if (!existing) {
        console.error(`No idea found with id ${resolvedId}`);
        process.exit(1);
      }

      const answers = await inquirer.prompt([
        {
          name: "title",
          message: "Title:",
          type: "input",
          default: existing.title,
        },
        {
          name: "description",
          message: "Description:",
          type: "input",
          default: existing.description ?? "",
        },
        {
          name: "tags",
          message: "Tags (comma separated):",
          type: "input",
          default: existing.tags.join(", "),
        },
        ricePrompt("reach", "Reach (1-5):", existing.reach),
        ricePrompt("impact", "Impact (1-5):", existing.impact),
        ricePrompt("confidence", "Confidence (1-5):", existing.confidence),
        ricePrompt("effort", "Effort (1-5):", existing.effort),
      ]);

      const updated = updateIdea(resolvedId, {
        title: answers.title,
        description: answers.description || null,
        tags: normalizeTags(answers.tags),
        reach: Number(answers.reach),
        impact: Number(answers.impact),
        confidence: Number(answers.confidence),
        effort: Number(answers.effort),
      });

      if (!updated) {
        console.error("Failed to update idea");
        process.exit(1);
      }

      console.log(`Updated idea ${updated.id} (score ${updated.score})`);
    });
}
