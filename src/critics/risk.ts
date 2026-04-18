import { ParsedDiffFile } from "../input/parseDiff";
import { Finding } from "../types/finding";
import { riskPatterns } from "../data/riskPatterns";

export function detectRisk(files: ParsedDiffFile[]): Finding[] {
    const findings: Finding[] = [];

    for (const file of files) {
        for (let i = 0; i < file.lines.length; i++) {
            const line = file.lines[i]!;
            const content = line.content;

            // Only examine added lines (start with '+' but not '+++')
            if (!content.startsWith("+") || content.startsWith("+++")) continue;

            for (const item of riskPatterns) {
                if (content.includes(item.pattern)) {
                    findings.push({
                        type: "risk",
                        severity: item.severity,
                        confidence: 0.9,
                        title: item.title,
                        short: `${item.title} detected.`,
                        normal: item.explanation,
                        file: file.file,
                        line: line.lineNumber ?? i + 1,
                        deep: {
                            explanation: item.explanation,
                            lineByLine: item.lineByLine,
                            runtime: item.runtime,
                            analogy: item.analogy,
                            before: item.before,
                            after: item.after,
                            syntax: item.pattern,
                            example: item.correct
                        },
                        suggestion: item.correct
                    });
                }
            }
        }
    }

    return findings;
}