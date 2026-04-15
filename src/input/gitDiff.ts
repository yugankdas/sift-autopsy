import simpleGit from "simple-git";

export async function getGitDiff() {
    const git = simpleGit();
    const diff = await git.diff();
    const status = await git.status();
    return {
        diff,
        files: status.files.map((file) => file.path),
    };
}