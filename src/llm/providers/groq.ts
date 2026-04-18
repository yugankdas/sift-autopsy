import Groq from "groq-sdk";
import { LlmProvider, LlmEnrichmentRequest } from "../types";
import { LlmEnrichment } from "../../types/enriched";
import { getApiKey } from "../../core/auth";

export class GroqProvider implements LlmProvider {
    readonly name = "groq";

    private client: Groq;
    private model: string;

    constructor() {
        // Priority: 1. Environment Variable, 2. Global Config (~/.siftcfg)
        const apiKey = process.env.GROQ_API_KEY || getApiKey();
        
        if (!apiKey) {
            throw new Error(
                "Groq API key is not set.\n" +
                "To fix this, either:\n" +
                "  1. Run 'sift auth <your-key>'\n" +
                "  2. Set the environment variable: export GROQ_API_KEY=your_key"
            );
        }

        this.client = new Groq({ apiKey });
        
        // Use a model with much higher daily limits by default (1.44M vs 100k)
        this.model = process.env.SIFT_LLM_MODEL || "llama-3.1-8b-instant";
    }

    async enrich(request: LlmEnrichmentRequest): Promise<LlmEnrichment> {
        const { finding, diffSnippet, fileName, mode } = request;
        const prompt = buildPrompt({ finding, diffSnippet, fileName, mode });

        let retries = 0;
        const maxRetries = 3;
        let lastError: any;

        while (retries <= maxRetries) {
            try {
                const response = await this.client.chat.completions.create({
                    model: this.model,
                    temperature: 0.3,
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        { role: "user", content: prompt }
                    ]
                });

                const raw = response.choices[0]?.message?.content ?? "";
                return parseResponse(raw, finding);
            } catch (err: any) {
                lastError = err;
                
                // If it's a rate limit (429), wait and retry
                if (err?.status === 429 && retries < maxRetries) {
                    const waitTime = Math.pow(2, retries) * 1000;
                    console.error(`[sift] Rate limit hit. Retrying in ${waitTime}ms... (Attempt ${retries + 1}/${maxRetries})`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                    retries++;
                    continue;
                }
                
                // For other errors, or if we ran out of retries, throw
                throw err;
            }
        }

        throw lastError || new Error("Enrichment failed after retries.");
    }
}


// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `
You are a senior software engineer providing teaching-quality explanations of code findings.

You will receive a finding produced by a deterministic static analysis tool called Sift.

Your job is ONLY to improve the quality of the explanation and teaching.

STRICT RULES:
- Respond ONLY with a valid JSON object.
- DO NOT return empty strings for any fields. If you are unsure, provide your best reasonable interpretation.
- "eli10" MUST be a simple explanation suitable for a child.
- "summary" MUST be exactly one sentence.
- Do NOT include markdown fences, preamble, or comments.

JSON Structure:
{
  "summary": "...",
  "eli10": "...",
  "betterExplanation": "...",
  "betterAnalogy": "...",
  "rewriteSuggestion": "..."
}
`.trim();

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildPrompt(req: LlmEnrichmentRequest): string {
    const { finding, diffSnippet, fileName, mode } = req;

    return `
File: ${fileName}${finding.line ? `:${finding.line}` : ""}
Finding: ${finding.title}
Current Det. Explanation: ${finding.deep?.explanation ?? finding.normal ?? finding.short}

Diff Snippet:
${diffSnippet}

Improve this finding's explanation. Return the requested JSON. Ensure ALL keys have meaningful content.
`.trim();
}

// ─── Response parser ──────────────────────────────────────────────────────────

function parseResponse(raw: string, finding: LlmEnrichmentRequest["finding"]): LlmEnrichment {
    try {
        const cleaned = raw
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();

        const parsed = JSON.parse(cleaned);
        
        const getVal = (keys: string[], fallback: string) => {
            for (const k of keys) {
                if (parsed[k] && String(parsed[k]).trim()) return String(parsed[k]).trim();
                const lowerK = k.toLowerCase().replace(/_|-/g, "");
                for (const actualKey of Object.keys(parsed)) {
                    const lowerActual = actualKey.toLowerCase().replace(/_|-/g, "");
                    if (lowerActual === lowerTarget(lowerK)) {
                        const val = String(parsed[actualKey]).trim();
                        if (val) return val;
                    }
                }
            }
            return fallback;
        };

        const lowerTarget = (s: string) => s; // simplicity

        return {
            summary: getVal(["summary", "short_summary"], finding.short),
            eli10: getVal(["eli10", "eli5", "simple"], ""), 
            betterExplanation: getVal(["betterExplanation", "explanation"], finding.deep?.explanation ?? finding.normal ?? finding.short),
            betterAnalogy: getVal(["betterAnalogy", "analogy"], finding.deep?.analogy ?? ""),
            rewriteSuggestion: getVal(["rewriteSuggestion", "suggestion"], finding.suggestion)
        };
    } catch {
        return {
            summary: finding.short,
            eli10: "",
            betterExplanation: finding.deep?.explanation ?? finding.normal ?? finding.short,
            betterAnalogy: finding.deep?.analogy ?? "",
            rewriteSuggestion: finding.suggestion
        };
    }
}


