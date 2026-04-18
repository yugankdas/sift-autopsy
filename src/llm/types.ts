import { Finding } from "../types/finding";
import { LlmEnrichment } from "../types/enriched";

// The context passed to a provider for each finding to enrich
export interface LlmEnrichmentRequest {
    finding: Finding;
    diffSnippet: string;   // the relevant lines from the diff
    fileName: string;
    mode: string;          // concise | normal | deep
}

// Every LLM provider must implement this interface
export interface LlmProvider {
    name: string;
    enrich(request: LlmEnrichmentRequest): Promise<LlmEnrichment>;
}
