export interface ParsedDiffLine {
    content: string;
    lineNumber?: number;
}

export interface ParsedDiffFile {
    file: string;
    lines: ParsedDiffLine[];
}

export function parseDiff(diff: string): ParsedDiffFile[] {
    const parsedFiles: ParsedDiffFile[] = [];

    const lines = diff.split("\n");

    let currentFile: ParsedDiffFile | null = null;
    let currentLineNumber: number | undefined = undefined;
    for (const line of lines) {
        const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);

        if (hunkMatch) {
            currentLineNumber = Number(hunkMatch[1]);
            continue;
        }
        if (line.startsWith("+++ b/")) {
            if (currentFile) {
                parsedFiles.push(currentFile);
            }

            currentFile = {
                file: line.replace("+++ b/", ""),
                lines: []
            };
        } else if (currentFile) {
            currentFile.lines.push({
                content: line,
                lineNumber: line.startsWith("+") && !line.startsWith("+++")
                    ? currentLineNumber
                    : undefined
            });
            if (currentLineNumber !== undefined) {
                currentLineNumber++;
            }
        }
    }

    if (currentFile) {
        parsedFiles.push(currentFile);
    }

    return parsedFiles;
}