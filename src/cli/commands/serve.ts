import { Command } from "commander";

export function registerServeCommand(program: Command): void {
  program
    .command("serve")
    .description("Run local web UI server (Phase 2)")
    .action(() => {
      console.log("Not implemented yet. The local web UI is built in Phase 2.");
    });
}
