import fs from "fs";
import path from "path";
import { SiftConfig } from "../types/config";

const DEFAULT_CONFIG: SiftConfig = {
    mode: "normal",
    minimumSeverity: "low",
    enabledCritics: ["summary", "risk", "hallucination", "simplification"],
    ignore: ["node_modules", "dist"]
};

export function loadConfig(overrides: Partial<SiftConfig> = {}): SiftConfig {
    let config = { ...DEFAULT_CONFIG };
    const configPath = path.resolve(process.cwd(), "sift.config.json");

    if (fs.existsSync(configPath)) {
        try {
            const fileContent = fs.readFileSync(configPath, "utf-8");
            const parsed = JSON.parse(fileContent);
            config = { ...config, ...parsed };
        } catch (error) {
            console.error(`Failed to parse sift.config.json: ${error}`);
        }
    }

    if (overrides.mode) config.mode = overrides.mode;
    if (overrides.minimumSeverity) config.minimumSeverity = overrides.minimumSeverity;
    if (overrides.enabledCritics && overrides.enabledCritics.length > 0) {
        config.enabledCritics = overrides.enabledCritics;
    }
    if (overrides.ignore && overrides.ignore.length > 0) {
        config.ignore = [...config.ignore, ...overrides.ignore];
    }

    return config;
}
