import { Finding } from "./finding";

// LLM-enriched layer added on top of a deterministic Finding
export interface LlmEnrichment {
    summary: string;        // concise one-liner
    eli10: string;          // explain like I'm 10
    betterExplanation: string;
    betterAnalogy: string;
    rewriteSuggestion: string;
}

// Finding extended with an optional LLM layer
export interface EnrichedFinding extends Finding {
    llm?: LlmEnrichment;
}
