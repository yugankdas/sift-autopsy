import { Command } from "commander";
import { getGitDiff } from "../input/gitDiff";

export const reviewCommand = new Command("review")
    .description("Review the current git diff")
    .option("--mode <mode>", "concise | normal | deep", "normal")
    .action(async (options: { mode: string }) => {
        const { diff, files } = await getGitDiff();

        console.log(`Loaded ${files.length} changed file(s).`);

        for (const file of files) {
            console.log(`- ${file}`);
        }

        console.log(`Mode: ${options.mode}`);
        console.log(`Diff length: ${diff.split("\n").length} lines`);
    });