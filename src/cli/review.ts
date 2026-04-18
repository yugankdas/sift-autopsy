import { Command } from "commander";

import { getGitDiff } from "../input/gitDiff";
import { parseDiff } from "../input/parseDiff";
import { runCritics } from "../critics";
import { renderTerminalOutput } from "../output/terminal";
import { loadConfig } from "../config/loadConfig";
import { runAnalysis } from "../core/analysis";
import { filterFiles } from "../input/filterFiles";
import { SEVERITY_WEIGHT, SiftConfig } from "../types/config";
import { FindingType, Severity } from "../types/finding";
import { EnrichedFinding } from "../types/enriched";
import { enrichFindings } from "../llm/enrich";
import { GroqProvider } from "../llm/providers/groq";

export const reviewCommand = new Command("review")
    .description("Review the current git diff")
    .argument("[file]", "Specific file to review")
    .option("--mode <mode>", "concise | normal | deep")
    .option("--staged", "Review only staged changes")
    .option("--unstaged", "Review only unstaged changes")
    .option("--severity <severity>", "low | medium | high | critical")
    .option("--critics <critics>", "Comma-separated list of critics")
    .option("--llm", "Enrich findings with LLM explanations (requires GROQ_API_KEY)")
    .action(async (file: string | undefined, options: any) => {
        if (typeof file === "object") {
            options = file;
            file = undefined;
        }

        try {
            const result = await runAnalysis({
                file,
                staged: options.staged,
                unstaged: options.unstaged,
                mode: options.mode,
                severity: options.severity,
                critics: options.critics ? options.critics.split(",").map((c: string) => c.trim()) : undefined
            });

            // ── Optional LLM enrichment ──────────────────────────────────────────
            let finalFindings: EnrichedFinding[] = result.findings;

            if (options.llm) {
                try {
                    console.log("[sift] Enriching findings with LLM (Groq)...");
                    const provider = new GroqProvider();
                    finalFindings = await enrichFindings(
                        result.findings,
                        result.parsedFiles,
                        provider,
                        result.config.mode
                    );
                } catch (err) {
                    console.error(
                        `[sift] Could not initialise LLM provider: ${err instanceof Error ? err.message : String(err)}`
                    );
                    console.error("[sift] Falling back to deterministic output.\n");
                }
            }

            renderTerminalOutput(result.filteredFiles, result.diff, result.config.mode, finalFindings);
        } catch (err) {
            console.error(`[sift] Review failed: ${err instanceof Error ? err.message : String(err)}`);
            process.exit(1);
        }
    });