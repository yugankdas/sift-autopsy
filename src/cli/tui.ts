import { Command } from "commander";
import { runAnalysis } from "../core/analysis";
import { SiftTui } from "../output/tui/App";

export const tuiCommand = new Command("tui")
    .description("Interactive TUI for reviewing findings")
    .argument("[file]", "Specific file to review")
    .option("--mode <mode>", "concise | normal | deep", "normal")
    .option("--staged", "Review only staged changes")
    .option("--unstaged", "Review only unstaged changes")
    .option("--severity <severity>", "low | medium | high | critical", "low")
    .option("--critics <critics>", "Comma-separated list of critics")
    .action(async (file: string | undefined, options: any) => {
        if (typeof file === "object") {
            options = file;
            file = undefined;
        }

        try {
            console.log("[sift] Analysing codebase for interactive review...");
            
            const results = await runAnalysis({
                file,
                staged: options.staged,
                unstaged: options.unstaged,
                mode: options.mode,
                severity: options.severity,
                critics: options.critics ? options.critics.split(",").map((c: string) => c.trim()) : undefined
            });

            if (results.findings.length === 0) {
                console.log("\n🔍 No findings found matching your filters.");
                console.log("Everything looks clean!");
                return;
            }

            const tui = new SiftTui({
                findings: results.findings,
                parsedFiles: results.parsedFiles,
                mode: results.config.mode,
                severity: results.config.minimumSeverity
            });


        } catch (err) {
            console.error(`[sift] TUI failed to start: ${err instanceof Error ? err.message : String(err)}`);
            process.exit(1);
        }
    });
