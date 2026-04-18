import { EnrichedFinding } from "../types/enriched";
import kleur from "kleur";

function getSeverityColor(severity: string) {
    switch (severity.toLowerCase()) {
        case "critical":
            return kleur.red().bold;
        case "high":
            return kleur.yellow().bold;
        case "medium":
            return kleur.cyan().bold;
        case "low":
            return kleur.gray;
        default:
            return kleur.white;
    }
}

function getIcon(type: string) {
    switch (type.toLowerCase()) {
        case "summary":
            return ">>";
        case "risk":
            return "!!";
        case "hallucination":
            return "??";
        case "simplification":
            return "--";
        default:
            return "*";
    }
}

function getSeverityIcon(severity: string) {
    switch (severity.toLowerCase()) {
        case "critical":
            return "!!!";
        case "high":
            return "!! ";
        case "medium":
            return "!  ";
        case "low":
            return ".  ";
        default:
            return "   ";
    }
}


function printLabel(label: string, color: (s: string) => string = kleur.white) {
    return kleur.bold(color(label.toUpperCase()));
}

function printCodeBlock(content: string, label?: string) {
    if (!content || !content.trim()) return;
    if (label) console.log(`  ${kleur.gray(label)}`);
    const lines = content.split("\n");
    for (const line of lines) {
        console.log(`  ${kleur.gray("│")} ${kleur.white(line)}`);
    }
}


function renderSummary(findings: EnrichedFinding[]) {
    const counts = {
        critical: findings.filter(f => f.severity === "critical").length,
        high: findings.filter(f => f.severity === "high").length,
        medium: findings.filter(f => f.severity === "medium").length,
        low: findings.filter(f => f.severity === "low").length,
    };

    console.log("\n" + kleur.bold().bgWhite().black(` SIFT REVIEW COMPLETED `));
    console.log(kleur.gray("┌──────────────────────────────────┐"));
    console.log(`${kleur.gray("│")} TOTAL FINDINGS: ${kleur.bold(findings.length.toString().padEnd(16))} ${kleur.gray("│")}`);
    console.log(kleur.gray("├──────────────────────────────────┤"));
    console.log(`${kleur.gray("│")} [!] CRITICAL: ${counts.critical.toString().padEnd(19)} ${kleur.gray("│")}`);
    console.log(`${kleur.gray("│")} [H] HIGH:     ${counts.high.toString().padEnd(19)} ${kleur.gray("│")}`);
    console.log(`${kleur.gray("│")} [M] MEDIUM:   ${counts.medium.toString().padEnd(19)} ${kleur.gray("│")}`);
    console.log(`${kleur.gray("│")} [L] LOW:      ${counts.low.toString().padEnd(19)} ${kleur.gray("│")}`);
    console.log(kleur.gray("└──────────────────────────────────┘"));
}

export function renderTerminalOutput(
    files: string[],
    diff: string,
    mode: string,
    findings: EnrichedFinding[]
) {
    console.log(`\n${kleur.bold("SIFTING THROUGH CHANGES...")}`);
    console.log(`${kleur.gray(`Targeting ${files.length} files | ${mode.toUpperCase()} mode`)}`);

    const orderedTypes = [
        "summary",
        "risk",
        "hallucination",
        "simplification"
    ];

    for (const type of orderedTypes) {
        const findingsOfType = findings.filter(
            (finding) => finding.type === type
        );

        if (findingsOfType.length === 0) continue;

        console.log(`\n${kleur.bold().underline(getIcon(type) + " " + type.toUpperCase())}`);

        for (const finding of findingsOfType) {
            const color = getSeverityColor(finding.severity);
            const icon = getSeverityIcon(finding.severity);

            console.log("\n" + kleur.gray("━".repeat(50)));
            console.log(`${icon} ${color(finding.title)} ${kleur.gray(`(${finding.severity.toUpperCase()})`)}`);

            if (finding.file || finding.line) {
                console.log(
                    `${kleur.gray(">")} ${kleur.cyan(finding.file ?? "unknown")}${finding.line ? kleur.gray(`:${finding.line}`) : ""}`
                );
            }

            // ── LLM summary badge ──
            if (finding.llm?.summary) {
                console.log(kleur.magenta(`* ${kleur.italic(finding.llm.summary)}`));
            }


            // Short/Description
            console.log(`\n  ${finding.normal ?? finding.short}`);

            // Educational AI sections (ELI10 & Analogy) should come first for a "quick hit"
            const eli10 = finding.llm?.eli10?.trim();
            if (eli10 && (mode === "normal" || mode === "deep")) {
                console.log(`\n  ${printLabel("ELI5 / ELI10:", kleur.magenta)}`);
                console.log(`  ${kleur.white(eli10)}`);
            }

            const analogy = (finding.llm?.betterAnalogy || finding.deep?.analogy)?.trim();
            if (analogy && (mode === "normal" || mode === "deep")) {
                console.log(`\n  ${printLabel("Analogy:", kleur.blue)}`);
                console.log(`  ${kleur.white(analogy)}`);
            }

            if (mode === "deep" && finding.deep) {
                // Preferred AI explanation
                const explanation = finding.llm?.betterExplanation || finding.deep.explanation;
                console.log(`\n  ${printLabel("Explanation:", kleur.blue)}`);
                console.log(`  ${explanation}`);
                if (finding.deep.lineByLine?.length) {
                    console.log(`\n  ${printLabel("Line-by-line:", kleur.blue)}`);
                    for (const line of finding.deep.lineByLine) {
                        console.log(`  ${kleur.blue("•")} ${line}`);
                    }
                }

                if (finding.deep.runtime) {
                    console.log(`\n  ${printLabel("Runtime:", kleur.blue)}`);
                    console.log(`  ${finding.deep.runtime}`);
                }

                if (finding.deep.before || finding.deep.after) {
                    console.log(`\n  ${printLabel("Code Delta:", kleur.blue)}`);
                    if (finding.deep.before) printCodeBlock(finding.deep.before, "Before");
                    if (finding.deep.after) printCodeBlock(finding.deep.after, "After");
                }

                if (finding.deep.syntax) {
                    console.log(`\n  ${printLabel("Syntax:", kleur.blue)}`);
                    console.log(`  ${kleur.gray(finding.deep.syntax)}`);
                }

                if (finding.deep.example) {
                    console.log(`\n  ${printLabel("Example Usage:", kleur.blue)}`);
                    printCodeBlock(finding.deep.example);
                }
            }


            // Final Suggestion
            const suggestion = (finding.llm?.rewriteSuggestion || finding.suggestion)?.trim();
            if (suggestion) {
                console.log(`\n  ${printLabel("Fix:", kleur.green)}`);
                console.log(`  ${kleur.green(suggestion)}`);
            }


        }
    }


    renderSummary(findings);

    console.log(`\n${kleur.gray("Use --mode deep for full educational breakdowns.")}`);
    console.log(`${kleur.gray("Run sift review --llm to enrich with AI-powered deep dives.")}`);
}