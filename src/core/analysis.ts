import { getGitDiff } from "../input/gitDiff";
import { parseDiff, ParsedDiffFile } from "../input/parseDiff";
import { runCritics } from "../critics";
import { filterFiles } from "../input/filterFiles";
import { SEVERITY_WEIGHT, SiftConfig } from "../types/config";
import { Finding } from "../types/finding";
import { loadConfig } from "../config/loadConfig";

export interface AnalysisResult {
    findings: Finding[];
    filteredFiles: string[];
    diff: string;
    parsedFiles: ParsedDiffFile[];
    config: SiftConfig;
}

export interface AnalysisOptions {
    file?: string;
    staged?: boolean;
    unstaged?: boolean;
    mode?: string;
    severity?: string;
    critics?: string[];
}

/**
 * Core analysis pipeline shared by CLI and TUI.
 */
export async function runAnalysis(options: AnalysisOptions = {}): Promise<AnalysisResult> {
    const overrides: Partial<SiftConfig> = {};
    if (options.mode) overrides.mode = options.mode as any;
    if (options.severity) overrides.minimumSeverity = options.severity as any;
    if (options.critics) overrides.enabledCritics = options.critics as any;

    const config = loadConfig(overrides);

    const { diff, files: changedFiles } = await getGitDiff({
        staged: options.staged,
        unstaged: options.unstaged,
        file: options.file
    });

    const validFilesKeys = filterFiles(changedFiles, config.ignore);
    const parsedFiles = parseDiff(diff).filter(pf => validFilesKeys.includes(pf.file));
    
    const findings = runCritics(parsedFiles, { enabledCritics: config.enabledCritics });

    const minWeight = SEVERITY_WEIGHT[config.minimumSeverity] || 1;
    const filteredFindings = findings.filter(f => (SEVERITY_WEIGHT[f.severity] || 1) >= minWeight);

    return {
        findings: filteredFindings,
        filteredFiles: validFilesKeys,
        diff,
        parsedFiles,
        config
    };
}
