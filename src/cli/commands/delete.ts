import { Command } from "commander";
import inquirer from "inquirer";
import { deleteIdea, getIdeaById, resolveIdeaId } from "../../db/index";

export function registerDeleteCommand(program: Command): void {
  program
    .command("delete <id>")
    .description("Delete an idea by id")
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

      const { confirm } = await inquirer.prompt([
        {
          name: "confirm",
          type: "confirm",
          message: `Delete idea '${existing.title}' (${existing.id})?`,
          default: false,
        },
      ]);

      if (!confirm) {
        console.log("Aborted.");
        return;
      }

      const ok = deleteIdea(resolvedId);
      if (!ok) {
        console.error("Failed to delete idea");
        process.exit(1);
      }

      console.log(`Deleted idea ${resolvedId}`);
    });
}
