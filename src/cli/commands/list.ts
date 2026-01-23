import { Command } from "commander";
import { listIdeas } from "../../db/index";
import { renderIdeasTable } from "../../utils/table";

export function registerListCommand(program: Command): void {
  program
    .command("list")
    .description("List ideas sorted by score")
    .option("--json", "Output as JSON")
    .action((options: { json?: boolean }) => {
      const ideas = listIdeas();
      if (options.json) {
        console.log(JSON.stringify(ideas, null, 2));
        return;
      }
      console.log(renderIdeasTable(ideas));
    });
}
