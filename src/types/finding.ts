export type FindingType =
    | "summary"
    | "risk"
    | "hallucination"
    | "simplification";

export type Severity =
    | "low"
    | "medium"
    | "high"
    | "critical";

export interface Finding {
    type: FindingType;
    severity: Severity;
    confidence: number;
    title: string;
    short: string;
    normal?: string;
    deep?: {
        explanation: string;
        lineByLine?: string[];
        runtime?: string;
        analogy?: string;
        before?: string;
        after?: string;
        syntax?: string;
        example?: string;
    };
    suggestion: string;
    file?: string;
    line?: number;
}