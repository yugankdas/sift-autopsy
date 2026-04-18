import blessed from "neo-blessed";

export interface Settings {
    mode: string;
    severity: string;
    watch: boolean;
    autoEnrich: boolean;
}

export interface SettingsMenuOptions {
    parent: any;
    current: Settings;
    onApply: (settings: Settings) => void;
    onClose: () => void;
}

export class SettingsMenu {
    public box: any;
    private list: any;

    constructor(options: SettingsMenuOptions) {
        this.box = (blessed as any).box({
            parent: options.parent,
            label: " SETTINGS ",
            width: 40,
            height: 12,
            top: "center",
            left: "center",
            border: "line",
            shadow: true,
            style: {
                border: { fg: "white" },
                label: { fg: "cyan", bold: true }
            }
        });

        const items = [
            `Mode: ${options.current.mode}`,
            `Min Severity: ${options.current.severity}`,
            `Function: ${options.current.watch ? "Watch" : "Review"}`,
            `AI Autopsy: ${options.current.autoEnrich ? "Auto" : "Manual"}`,
            `-------------------`,
            `Apply Changes`,
            `Cancel`
        ];

        this.list = (blessed as any).list({
            parent: this.box,
            top: 1,
            left: 1,
            right: 1,
            bottom: 1,
            items: items,
            tags: true,
            keys: true,
            vi: true,
            style: {
                selected: { bg: "cyan", fg: "black" }
            }
        });


        // Store internal state for changes
        const pending = { ...options.current };

        this.list.on("select", (item: any, index: number) => {
            switch (index) {
                case 0: // Mode
                    pending.mode = this.toggleMode(pending.mode);
                    break;
                case 1: // Severity
                    pending.severity = this.toggleSeverity(pending.severity);
                    break;
                case 2: // Function
                    pending.watch = !pending.watch;
                    break;
                case 3: // AI
                    pending.autoEnrich = !pending.autoEnrich;
                    break;
                case 5: // Apply
                    options.onApply(pending);
                    return;
                case 6: // Cancel
                    options.onClose();
                    return;
            }
            // Update display
            this.updateItems(pending);
            options.parent.render();
        });

        this.list.key(["escape", "q", "s"], () => {
            options.onClose();
        });

        this.list.focus();
    }

    private updateItems(settings: Settings) {
        const items = [
            `Mode: ${settings.mode}`,
            `Min Severity: ${settings.severity}`,
            `Function: ${settings.watch ? "Watch" : "Review"}`,
            `AI Autopsy: ${settings.autoEnrich ? "Auto" : "Manual"}`,
            `-------------------`,
            `Apply Changes`,
            `Cancel`
        ];
        this.list.setItems(items);
    }


    private toggleMode(mode: string): string {
        const order = ["concise", "normal", "deep"];
        const idx = order.indexOf(mode);
        return order[(idx + 1) % order.length] || "normal";
    }

    private toggleSeverity(sev: string): string {
        const order = ["low", "medium", "high", "critical"];
        const idx = order.indexOf(sev);
        return order[(idx + 1) % order.length] || "low";
    }


    public hide() {
        this.box.detach();
    }
}
