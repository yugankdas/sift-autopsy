import { Finding } from "../types/finding";
import { EnrichedFinding } from "../types/enriched";
import { LlmProvider } from "./types";
import { ParsedDiffFile } from "../input/parseDiff";

/**
 * Enrich all findings with LLM-generated explanations.
 *
 * Each finding is enriched independently. Failures are caught individually
 * so one bad LLM response never kills the entire run.
 *
 * @param findings  The deterministic findings from runCritics()
 * @param files     The ParsedDiffFile array so we can extract relevant diff context
 * @param provider  Any object implementing LlmProvider (Groq, OpenAI, etc.)
 * @param mode      The report mode: concise | normal | deep
 */
export async function enrichFindings(
    findings: Finding[],
    files: ParsedDiffFile[],
    provider: LlmProvider,
    mode: string
): Promise<EnrichedFinding[]> {
    const enriched: EnrichedFinding[] = [];

    for (const finding of findings) {
        const diffSnippet = extractDiffSnippet(finding, files);

        try {
            const llm = await provider.enrich({
                finding,
                diffSnippet,
                fileName: finding.file ?? "unknown",
                mode
            });

            enriched.push({ ...finding, llm });
        } catch (err) {
            // Graceful degradation: include the finding without LLM enrichment
            console.error(
                `[sift] LLM enrichment failed for "${finding.title}": ${err instanceof Error ? err.message : String(err)}`
            );
            enriched.push({ ...finding });
        }

        // Add a small 200ms delay between findings to avoid RPM (Requests Per Minute) burst limits
        await new Promise(resolve => setTimeout(resolve, 200));
    }


    return enriched;
}

/**
 * Extract the most relevant lines from the diff for a given finding.
 * Grabs up to 10 lines around the finding's reported line number.
 */
function extractDiffSnippet(finding: Finding, files: ParsedDiffFile[]): string {
    const file = files.find((f) => f.file === finding.file);
    if (!file) return "(no diff context available)";

    const targetLine = finding.line;

    if (!targetLine) {
        // No line number — just return the first 15 added lines
        return file.lines
            .filter((l) => l.content.startsWith("+") && !l.content.startsWith("+++"))
            .slice(0, 15)
            .map((l) => l.content)
            .join("\n");
    }

    // Find lines close to the reported line number
    const nearby = file.lines.filter((l) => {
        if (!l.lineNumber) return false;
        return Math.abs(l.lineNumber - targetLine) <= 5;
    });

    if (nearby.length > 0) {
        return nearby.map((l) => `${l.lineNumber ?? "?"}: ${l.content}`).join("\n");
    }

    // Fallback: return first 10 added lines from the file
    return file.lines
        .filter((l) => l.content.startsWith("+") && !l.content.startsWith("+++"))
        .slice(0, 10)
        .map((l) => l.content)
        .join("\n");
}
