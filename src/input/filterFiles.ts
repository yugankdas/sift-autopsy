import fs from "fs";
import path from "path";
import ignore from "ignore";

export function filterFiles(files: string[], configIgnore: string[]): string[] {
    const ig = ignore();
    
    if (configIgnore.length > 0) {
        ig.add(configIgnore);
    }
    
    const ignorePath = path.resolve(process.cwd(), ".siftignore");
    if (fs.existsSync(ignorePath)) {
        const ignoreFileContent = fs.readFileSync(ignorePath, "utf-8");
        ig.add(ignoreFileContent);
    }

    return ig.filter(files);
}
