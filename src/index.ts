import { Command } from "commander";
import { reviewCommand } from "./cli/review";

const program = new Command();

program
    .name("sift")
    .description("Review AI-generated code")
    .version("0.1.0");

program.addCommand(reviewCommand);
program.parse();
