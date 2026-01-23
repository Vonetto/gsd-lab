import { Command } from "commander";
import inquirer from "inquirer";
import { deleteIdea, getIdeaById } from "../../db/index";

export function registerDeleteCommand(program: Command): void {
  program
    .command("delete <id>")
    .description("Delete an idea by id")
    .action(async (id: string) => {
      const existing = getIdeaById(id);
      if (!existing) {
        console.error(`No idea found with id ${id}`);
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

      const ok = deleteIdea(id);
      if (!ok) {
        console.error("Failed to delete idea");
        process.exit(1);
      }

      console.log(`Deleted idea ${id}`);
    });
}
