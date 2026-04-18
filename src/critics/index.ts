import { ParsedDiffFile } from "../input/parseDiff";
import { Finding } from "../types/finding";

import { explainDiff } from "./explain";
import { detectHallucination } from "./hallucination";
import { detectRisk } from "./risk";
import { detectSimplification } from "./simplify";

export function runCritics(files: ParsedDiffFile[], options?: { enabledCritics?: string[] }): Finding[] {
    const findings: Finding[] = [];

    const enabled = options?.enabledCritics;

    if (!enabled || enabled.includes("summary")) {
        findings.push(...explainDiff(files));
    }

    if (!enabled || enabled.includes("hallucination")) {
        const hallucinationFindings = detectHallucination(files);
        findings.push(...hallucinationFindings);
    }

    if (!enabled || enabled.includes("risk")) {
        const riskFindings = detectRisk(files);
        findings.push(...riskFindings);
    }

    if (!enabled || enabled.includes("simplification")) {
        const simplificationFindings = detectSimplification(files);
        findings.push(...simplificationFindings);
    }

    return findings;
}