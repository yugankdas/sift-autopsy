import blessed from "neo-blessed";
import { EnrichedFinding } from "../../types/enriched";

export interface FindingDetailOptions {
    parent: any;
    width: string | number;
    left: string | number;
}

export class FindingDetail {
    public box: any;

    constructor(options: FindingDetailOptions) {
        this.box = (blessed as any).box({
            parent: options.parent,

            label: " AUTOPSY REPORT ",
            width: options.width,
            height: "100%-3",
            top: 1,
            left: options.left,
            border: "line",
            scrollable: true,
            alwaysScroll: true,
            keys: true,
            vi: true,
            mouse: true,
            tags: true,
            style: {
                border: {
                    fg: "gray"
                },
                label: {
                    fg: "white",
                    bold: true
                }
            },
            scrollbar: {
                ch: " ",
                track: {
                    bg: "gray"
                },
                style: {
                    inverse: true
                }
            }
        });
    }

    public update(finding: EnrichedFinding | null) {
        if (!finding) {
            this.box.setContent("{center}{gray-fg}Select a finding to see the autopsy.{/gray-fg}{/center}");
            return;
        }

        let content = "";

        // 1. Header
        const sevColor = this.getSeverityColor(finding.severity);
        content += `{${sevColor}-fg}{bold}${finding.title.toUpperCase()}{/bold}{/${sevColor}-fg} ${finding.file ? `{gray-fg}(${finding.file}:${finding.line ?? "?"}){/gray-fg}` : ""}\n`;
        content += `${"─".repeat(50)}\n\n`;

        // 2. AI Summary (Sparkle)
        if (finding.llm?.summary) {
            content += `{magenta-fg}{italic}* ${finding.llm.summary}{/italic}{/magenta-fg}\n\n`;
        } else if (finding.llm === undefined) {
             content += `{gray-fg}{italic}* [AI Enrichment available - Press 'L' to autopsy]{/italic}{/gray-fg}\n\n`;
        }

        // 3. Short/Normal Description
        content += `${finding.normal ?? finding.short}\n\n`;

        // 4. Educational AI sections
        const eli10 = finding.llm?.eli10;
        if (eli10) {
            content += `{magenta-fg}{bold}ELI5 / ELI10{/bold}{/magenta-fg}\n`;
            content += `${eli10}\n\n`;
        }

        const analogy = finding.llm?.betterAnalogy || finding.deep?.analogy;
        if (analogy) {
            content += `{blue-fg}{bold}ANALOGY{/bold}{/blue-fg}\n`;
            content += `${analogy}\n\n`;
        }

        // 5. Technical details
        const explanation = finding.llm?.betterExplanation || finding.deep?.explanation;
        if (explanation) {
            content += `{blue-fg}{bold}EXPLANATION{/bold}{/blue-fg}\n`;
            content += `${explanation}\n\n`;
        }

        if (finding.deep?.before || finding.deep?.after) {
            content += `{blue-fg}{bold}CODE DELTA{/bold}{/blue-fg}\n`;
            if (finding.deep.before) {
                content += `{gray-fg}Before:{/gray-fg}\n{white-fg}${finding.deep.before}{/white-fg}\n`;
            }
            if (finding.deep.after) {
                content += `{gray-fg}After:{/gray-fg}\n{white-fg}${finding.deep.after}{/white-fg}\n`;
            }
            content += `\n`;
        }

        // 6. Fix
        const suggestion = finding.llm?.rewriteSuggestion || finding.suggestion;
        if (suggestion) {
            content += `{green-fg}{bold}FIX{/bold}{/green-fg}\n`;
            content += `{green-fg}${suggestion}{/green-fg}\n`;
        }

        this.box.setContent(content);
        this.box.scrollTo(0);
    }

    private getSeverityColor(severity: string): string {
        switch (severity.toLowerCase()) {
            case "critical": return "red";
            case "high": return "yellow";
            case "medium": return "cyan";
            case "low": return "gray";
            default: return "white";
        }
    }
}
