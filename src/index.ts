#!/usr/bin/env node
import "dotenv/config";
import { Command } from "commander";
import { reviewCommand } from "./cli/review";
import { tuiCommand } from "./cli/tui";
import { authCommand } from "./cli/auth";
import { initCommand } from "./cli/init";

const program = new Command();



program
    .name("sift")
    .description("Autopsy AI-generated code changes")
    .version("0.1.0");

program.addCommand(reviewCommand);
program.addCommand(tuiCommand);
program.addCommand(authCommand);
program.addCommand(initCommand);
program.parse();



