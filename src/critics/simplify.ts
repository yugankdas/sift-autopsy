import { ParsedDiffFile } from "../input/parseDiff";
import { Finding } from "../types/finding";
import { simplificationPatterns } from "../data/simplificationPatterns";

// Minimum number of added lines to trigger the "large function" heuristic
const LARGE_FUNCTION_THRESHOLD = 30;

export function detectSimplification(files: ParsedDiffFile[]): Finding[] {
    const findings: Finding[] = [];

    for (const file of files) {
        // Only examine added lines (start with '+' but not '+++')
        const addedLines = file.lines.filter(
            (l) => l.content.startsWith("+") && !l.content.startsWith("+++")
        );
        const addedContent = addedLines.map((l) => l.content).join("\n");

        // --- NESTED IF detection ---
        const ifCount = (addedContent.match(/if\s*\(/g) || []).length;
        if (ifCount >= 3) {
            const pattern = simplificationPatterns.find(p => p.id === "nested-if")!;
            findings.push(buildFinding(pattern, file, addedLines[0]?.lineNumber));
        }

        // --- NESTED TERNARY detection ---
        // Look for lines that have more than one ternary `?` operator
        const ternaryLines = addedLines.filter((l) => {
            const stripped = l.content.replace(/["'`][^"'`]*["'`]/g, ""); // remove string literals
            return (stripped.match(/\?/g) || []).length >= 2;
        });
        if (ternaryLines.length >= 1) {
            const pattern = simplificationPatterns.find(p => p.id === "nested-ternary")!;
            findings.push(buildFinding(pattern, file, ternaryLines[0]?.lineNumber ?? addedLines[0]?.lineNumber));
        }

        // --- REPEATED CONDITION detection ---
        // Extract all if-conditions and look for duplicates
        const conditionMatches = [...addedContent.matchAll(/if\s*\(([^)]+)\)/g)];
        const conditions = conditionMatches.map((m) => m[1]?.trim());
        const conditionCounts = new Map<string, number>();
        for (const cond of conditions) {
            if (!cond) continue;
            conditionCounts.set(cond, (conditionCounts.get(cond) ?? 0) + 1);
        }
        const hasRepeated = [...conditionCounts.values()].some((count) => count >= 2);
        if (hasRepeated) {
            const pattern = simplificationPatterns.find(p => p.id === "repeated-condition")!;
            findings.push(buildFinding(pattern, file, addedLines[0]?.lineNumber));
        }

        // --- LARGE FUNCTION detection ---
        // Simple heuristic: >30 added lines and contains a function keyword
        const hasFunctionKeyword =
            addedContent.includes("function ") || addedContent.includes("=> {");
        if (addedLines.length > LARGE_FUNCTION_THRESHOLD && hasFunctionKeyword) {
            const pattern = simplificationPatterns.find(p => p.id === "long-function")!;
            findings.push(buildFinding(pattern, file, addedLines[0]?.lineNumber));
        }

        // --- DUPLICATE BLOCK detection ---
        // Look for repeated 3-line sequences within the added content
        if (addedLines.length >= 6) {
            const lineContents = addedLines.map((l) => l.content.trim());
            const seen = new Set<string>();
            let hasDuplicate = false;
            for (let i = 0; i <= lineContents.length - 3; i++) {
                const chunk = lineContents.slice(i, i + 3).join("\n");
                if (chunk.trim().length < 10) continue; // skip trivial chunks like "}", "{", ""
                if (seen.has(chunk)) {
                    hasDuplicate = true;
                    break;
                }
                seen.add(chunk);
            }
            if (hasDuplicate) {
                const pattern = simplificationPatterns.find(p => p.id === "duplicate-block")!;
                findings.push(buildFinding(pattern, file, addedLines[0]?.lineNumber));
            }
        }
    }

    return findings;
}

function buildFinding(
    pattern: (typeof simplificationPatterns)[number],
    file: ParsedDiffFile,
    firstLine?: number
): Finding {
    return {
        type: "simplification",
        severity: "medium",
        confidence: 0.7,
        title: pattern.title,
        short: `${pattern.title} detected.`,
        normal: pattern.explanation,
        file: file.file,
        line: firstLine ?? 1,
        deep: {
            explanation: pattern.explanation,
            lineByLine: pattern.lineByLine,
            runtime: pattern.runtime,
            analogy: pattern.analogy,
            before: pattern.before,
            after: pattern.after,
            syntax: pattern.suggestion,
            example: pattern.after
        },
        suggestion: pattern.suggestion
    };
}