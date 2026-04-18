import { Severity, FindingType } from "./finding";

export interface SiftConfig {
    mode: "concise" | "normal" | "deep";
    minimumSeverity: Severity;
    enabledCritics: FindingType[];
    ignore: string[];
}

export const SEVERITY_WEIGHT: Record<Severity, number> = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4,
};
