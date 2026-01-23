import { Command } from "commander";

export function registerExportCommand(program: Command): void {
  program
    .command("export")
    .description("Export ideas (Phase 4)")
    .action(() => {
      console.log("Not implemented yet. Export is built in Phase 4.");
    });
}
