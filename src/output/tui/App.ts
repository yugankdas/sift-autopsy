import blessed from "neo-blessed";
import { EnrichedFinding } from "../../types/enriched";
import { FindingList } from "./FindingList";
import { FindingDetail } from "./FindingDetail";
import { GroqProvider } from "../../llm/providers/groq";
import { enrichFindings } from "../../llm/enrich";
import { ParsedDiffFile } from "../../input/parseDiff";
import { runAnalysis } from "../../core/analysis";
import { SettingsMenu, Settings } from "./SettingsMenu";

export interface TuiOptions {
    findings: EnrichedFinding[];
    parsedFiles: ParsedDiffFile[];
    mode: string;
    severity: string;
}

export class SiftTui {
    private screen: any;
    private findings: EnrichedFinding[];
    private parsedFiles: ParsedDiffFile[];
    private header: any;
    private list: FindingList;
    private detail: FindingDetail;
    private footer: any;
    private settings: Settings;
    private menu: SettingsMenu | null = null;
    private watchTimer: NodeJS.Timeout | null = null;
    private lastDiff: string = "";

    private selectedFinding: EnrichedFinding | null = null;
    private provider: GroqProvider | null = null;
    private isAnalyzing: boolean = false;

    constructor(options: TuiOptions) {
        this.findings = [...options.findings];
        this.parsedFiles = options.parsedFiles;
        this.settings = {
            mode: options.mode,
            severity: options.severity,
            watch: false,
            autoEnrich: false
        };

        this.screen = (blessed as any).screen({
            smartCSR: true,
            title: "Sift Autopsy TUI",
            cursor: {
                artificial: true,
                shape: "line",
                blink: true,
                color: "white"
            }
        });

        // 1. Header
        this.header = (blessed as any).box({
            parent: this.screen,
            top: 0,
            left: 0,
            width: "100%",
            height: 1,
            content: " SIFT AUTOPSY {bold}INTERACTIVE{/bold}",
            tags: true,
            style: {
                bg: "black",
                fg: "white"
            }
        });

        // 2. Sidebar (Finding List)
        this.list = new FindingList({
            parent: this.screen,
            width: "30%",
            left: 0,
            findings: this.findings,
            onSelect: (f: EnrichedFinding) => this.onFindingSelect(f)
        });

        // 3. Detail View
        this.detail = new FindingDetail({
            parent: this.screen,
            width: "70%",
            left: "30%"
        });

        // 4. Footer
        this.footer = (blessed as any).box({
            parent: this.screen,
            bottom: 0,
            left: 0,
            width: "100%",
            height: 1,
            content: " {gray-fg}Keys: [↑/↓] Nav | [S] Settings | [W] Watch | [L] Enrich | [Q] Quit{/gray-fg}",
            tags: true,
            style: {
                bg: "black"
            }
        });

        // Global keybindings
        this.screen.key(["q", "C-c", "escape"], () => {
             return process.exit(0);
        });

        this.screen.key(["l"], async () => {
            if (this.selectedFinding && !this.isAnalyzing) {
                await this.enrichSelectedFinding();
            }
        });

        this.screen.key(["s"], () => {
             this.toggleSettings();
        });

        this.screen.key(["w"], () => {
            this.settings.watch = !this.settings.watch;
            this.updateFunctionMode();
            this.screen.render();
        });

        // Initialize with first finding selected
        const first = this.findings[0];
        if (first) {
            this.onFindingSelect(first);
        }

        this.list.focus();
        this.screen.render();
    }

    private toggleSettings() {
        if (this.menu) {
            this.menu.hide();
            this.menu = null;
            this.list.focus();
        } else {
            this.menu = new SettingsMenu({
                parent: this.screen,
                current: this.settings,
                onApply: (newSettings) => {
                    this.settings = newSettings;
                    this.menu?.hide();
                    this.menu = null;
                    this.updateFunctionMode();
                    this.refreshAnalysis();
                    this.list.focus();
                },
                onClose: () => {
                    this.menu?.hide();
                    this.menu = null;
                    this.list.focus();
                    this.screen.render();
                }
            });
        }
        this.screen.render();
    }

    private updateFunctionMode() {
        if (this.settings.watch) {
            this.header.setContent(` SIFT AUTOPSY {bold}INTERACTIVE{/bold} {yellow-fg}[WATCHING]{/yellow-fg}`);
            if (!this.watchTimer) {
                this.watchTimer = setInterval(() => this.checkForChanges(), 3000);
            }
        } else {
            this.header.setContent(` SIFT AUTOPSY {bold}INTERACTIVE{/bold}`);
            if (this.watchTimer) {
                clearInterval(this.watchTimer);
                this.watchTimer = null;
            }
        }
    }

    private async checkForChanges() {
        if (this.isAnalyzing) return;
        
        try {
            // Minimal check: just run analysis but only update if diff changed
            const result = await runAnalysis({
                mode: this.settings.mode,
                severity: this.settings.severity
            });

            if (result.diff !== this.lastDiff) {
                this.lastDiff = result.diff;
                this.applyAnalysisResult(result.findings, result.parsedFiles);
            }
        } catch (err) {
            // Silently ignore polling errors to avoid flashing
        }
    }

    private async refreshAnalysis() {
        if (this.isAnalyzing) return;
        this.isAnalyzing = true;
        this.footer.setContent(" {magenta-fg}Refreshing analysis...{/magenta-fg}");
        this.screen.render();

        try {
            const result = await runAnalysis({
                mode: this.settings.mode,
                severity: this.settings.severity
            });
            this.lastDiff = result.diff;
            await this.applyAnalysisResult(result.findings, result.parsedFiles);
            this.footer.setContent(" {green-fg}Refreshed!{/green-fg} Keys: [↑/↓] Nav | [S] Settings | [L] Enrich | [Q] Quit");
        } catch (err) {
            this.footer.setContent(` {red-fg}Error: ${err instanceof Error ? err.message : "Refresh failed"}{/red-fg}`);
        } finally {
            this.isAnalyzing = false;
            this.screen.render();
        }
    }

    private async applyAnalysisResult(findings: EnrichedFinding[], parsedFiles: ParsedDiffFile[]) {
        this.findings = findings;
        this.parsedFiles = parsedFiles;
        
        // Auto-enrich if enabled
        if (this.settings.autoEnrich && this.findings.length > 0) {
            this.footer.setContent(" {magenta-fg}Auto-enriching with AI...{/magenta-fg}");
            this.screen.render();
            
            if (!this.provider) this.provider = new GroqProvider();
            this.findings = await enrichFindings(this.findings, this.parsedFiles, this.provider, this.settings.mode);
        }

        this.list.refreshData(this.findings);
        
        // Restore selection if possible, otherwise first
        const firstFinding = this.findings[0];
        if (firstFinding) {
            this.onFindingSelect(firstFinding);
        } else {
            this.detail.update(null);
        }

        
        this.screen.render();
    }

    private onFindingSelect(finding: EnrichedFinding) {
        this.selectedFinding = finding;
        this.detail.update(finding);
        this.screen.render();
    }

    private async enrichSelectedFinding() {
        if (!this.selectedFinding || this.selectedFinding.llm) return;
        this.isAnalyzing = true;

        // Visual feedback
        this.footer.setContent(" {magenta-fg}Enriching finding with AI... please wait{/magenta-fg}");
        this.screen.render();

        try {
            if (!this.provider) {
                this.provider = new GroqProvider();
            }

            const results = await enrichFindings(
                [this.selectedFinding],
                this.parsedFiles,
                this.provider,
                this.settings.mode
            );

            if (results.length > 0 && results[0]) {
                const refreshed = results[0];
                const idx = this.findings.findIndex(f => f.title === refreshed.title && f.file === refreshed.file);
                if (idx !== -1) {
                    this.findings[idx] = refreshed;
                    this.selectedFinding = refreshed;
                }
                
                this.detail.update(refreshed);
                this.footer.setContent(" {green-fg}Enrichment complete!{/green-fg} Keys: [↑/↓] Nav | [S] Settings | [L] Enrich | [Q] Quit");
            }
        } catch (err) {
            this.footer.setContent(` {red-fg}Error: ${err instanceof Error ? err.message : "AI failed"}{/red-fg}`);
        } finally {
            this.isAnalyzing = false;
        }

        this.screen.render();
    }

    public render() {
        this.screen.render();
    }
}

