import { ParsedDiffFile } from "../input/parseDiff";
import { Finding } from "../types/finding";
import { hallucinationPatterns } from "../data/hallucinations";

export function detectHallucination(files: ParsedDiffFile[]): Finding[] {
    const findings: Finding[] = [];

    for (const file of files) {
        for (let i = 0; i < file.lines.length; i++) {
            const line = file.lines[i]!;
            const content = line.content;

            // Only examine added lines (start with '+' but not '+++')
            if (!content.startsWith("+") || content.startsWith("+++")) continue;

            for (const item of hallucinationPatterns) {
                if (content.includes(item.pattern)) {
                    findings.push({
                        type: "hallucination",
                        severity: "high",
                        confidence: 0.9,
                        title: item.title,
                        short: `${item.pattern} does not exist. (${item.category})`,
                        normal: `The code uses \`${item.pattern}\`, but that API does not exist. ${item.explanation}`,
                        file: file.file,
                        line: line.lineNumber ?? i + 1,
                        deep: {
                            explanation: item.explanation,
                            runtime: item.runtime,
                            analogy: item.analogy,
                            before: item.before,
                            after: item.after,
                            syntax: item.correct,
                            example: `Replace with: ${item.correct}`
                        },
                        suggestion: `Use ${item.correct} instead.`
                    });
                }
            }
        }
    }

    return findings;
}