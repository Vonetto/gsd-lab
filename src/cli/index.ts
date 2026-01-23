#!/usr/bin/env node
import { Command } from "commander";
import { registerAddCommand } from "./commands/add";
import { registerListCommand } from "./commands/list";
import { registerEditCommand } from "./commands/edit";
import { registerDeleteCommand } from "./commands/delete";
import { registerServeCommand } from "./commands/serve";
import { registerExportCommand } from "./commands/export";

const program = new Command();

program
  .name("idea")
  .description("Idea Forge CLI")
  .version("0.1.0");

registerAddCommand(program);
registerListCommand(program);
registerEditCommand(program);
registerDeleteCommand(program);
registerServeCommand(program);
registerExportCommand(program);

program.parse(process.argv);
