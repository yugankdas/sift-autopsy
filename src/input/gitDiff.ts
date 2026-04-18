import simpleGit from "simple-git";

export async function getGitDiff(options?: { staged?: boolean; unstaged?: boolean; file?: string }) {
    const git = simpleGit();
    
    let diff = "";
    
    const fileArgs = options?.file ? [options.file] : [];

    if (options?.staged && !options?.unstaged) {
        diff = await git.diff(["-U5", "--cached", ...fileArgs]);
    } else if (options?.unstaged && !options?.staged) {
        diff = await git.diff(["-U5", ...fileArgs]);
    } else {
        const unstagedDiff = await git.diff(["-U5", ...fileArgs]);
        const stagedDiff = await git.diff(["-U5", "--cached", ...fileArgs]);
        diff = `${unstagedDiff}\n${stagedDiff}`;
    }


    const status = await git.status();

    // If a specific file is requested, just return that file as the only changed file
    // Otherwise use git status files
    let files = status.files.map((file) => file.path);
    if (options?.file) {
        files = files.filter(f => f === options.file);
        if (files.length === 0) files = [options.file];
    }

    return {
        diff,
        files
    };
}