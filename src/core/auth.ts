import fs from "fs";
import path from "path";
import os from "os";

const CONFIG_FILE = ".siftcfg";

export interface GlobalConfig {
    groqApiKey?: string;
}

function getConfigPath(): string {
    return path.join(os.homedir(), CONFIG_FILE);
}

export function saveGlobalConfig(config: GlobalConfig): void {
    const configPath = getConfigPath();
    const existing = getGlobalConfig();
    const updated = { ...existing, ...config };
    fs.writeFileSync(configPath, JSON.stringify(updated, null, 2), "utf-8");
}

export function getGlobalConfig(): GlobalConfig {
    const configPath = getConfigPath();
    if (!fs.existsSync(configPath)) {
        return {};
    }
    try {
        const content = fs.readFileSync(configPath, "utf-8");
        return JSON.parse(content);
    } catch (error) {
        return {};
    }
}

export function saveApiKey(key: string): void {
    saveGlobalConfig({ groqApiKey: key });
}

export function getApiKey(): string | undefined {
    return getGlobalConfig().groqApiKey;
}
