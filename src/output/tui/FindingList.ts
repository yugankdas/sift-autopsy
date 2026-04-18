import blessed from "neo-blessed";
import { EnrichedFinding } from "../../types/enriched";

export interface FindingListOptions {
    parent: any;
    width: string | number;
    left: string | number;
    findings: EnrichedFinding[];
    onSelect: (finding: EnrichedFinding) => void;
}

export class FindingList {
    public box: any;
    private findings: EnrichedFinding[];

    constructor(options: FindingListOptions) {
        this.findings = options.findings;

        this.box = (blessed as any).list({
            parent: options.parent,
            label: " FINDINGS ",
            width: options.width,
            height: "100%-3",
            top: 1,
            left: options.left,
            border: "line",
            tags: true,
            style: {

                item: {
                    hover: {
                        bg: "blue"
                    }
                },
                selected: {
                    bg: "blue",
                    bold: true
                },
                border: {
                    fg: "gray"
                },
                label: {
                    fg: "white",
                    bold: true
                }
            },
            keys: true,
            vi: true,
            mouse: true,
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

        // Map findings to display strings
        const items = this.findings.map(f => {
            const severity = f.severity.toUpperCase().padEnd(8);
            return `{${this.getSeverityColor(f.severity)}-fg}[${severity}]{/blue-fg} ${f.title}`;
        });

        this.box.setItems(items as any);

        this.box.on("select item", () => {
            const index = this.box.selected;
            const selection = this.findings[index];
            if (options.onSelect && selection) {
                options.onSelect(selection);
            }
        });

        // Also trigger on key up/down for instant preview
        this.box.on("keypress", (ch: any, key: any) => {
            if (key.name === "up" || key.name === "down" || key.name === "j" || key.name === "k") {
                // Let blessed process the key first
                process.nextTick(() => {
                    const index = this.box.selected;
                    const selection = this.findings[index];
                    if (selection) {
                        options.onSelect(selection);
                    }
                });
            }
        });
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

    public focus() {
        this.box.focus();
    }

    public refreshData(findings: EnrichedFinding[]) {
        this.findings = findings;
        const items = this.findings.map(f => {
            const severity = f.severity.toUpperCase().padEnd(8);
            return `{${this.getSeverityColor(f.severity)}-fg}[${severity}]{/blue-fg} ${f.title}`;
        });
        this.box.setItems(items as any);
    }
}


