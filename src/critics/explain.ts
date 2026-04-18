import { Finding } from "../types/finding";
import { ParsedDiffFile } from "../input/parseDiff";
import { summaryPatterns } from "../data/summaryPatterns";

export function explainDiff(files: ParsedDiffFile[]): Finding[] {
    const findings: Finding[] = [];

    for (const file of files) {
        // Join only added lines for summary analysis
        const addedLines = file.lines.filter(
            (l) => l.content.startsWith("+") && !l.content.startsWith("+++")
        );
        const content = addedLines.map((l) => l.content).join("\n");

        for (const pattern of summaryPatterns) {
            if (content.includes(pattern.trigger)) {
                // Find the first line where the trigger appears
                const matchingLine = addedLines.find((l) =>
                    l.content.includes(pattern.trigger)
                );

                findings.push({
                    type: "summary",
                    severity: "low",
                    confidence: 0.85,
                    title: pattern.title,
                    short: pattern.short,
                    normal: pattern.normal,
                    file: file.file,
                    line: matchingLine?.lineNumber ?? file.lines[0]?.lineNumber ?? 1,
                    deep: {
                        explanation: pattern.explanation,
                        lineByLine: pattern.lineByLine,
                        runtime: pattern.runtime,
                        analogy: pattern.analogy,
                        before: pattern.before,
                        after: pattern.after,
                        syntax: pattern.syntax,
                        example: pattern.example
                    },
                    suggestion: pattern.suggestion
                });
            }
        }
    }

    return findings;
}