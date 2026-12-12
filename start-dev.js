const { spawn } = require("child_process");
const path = require("path");

const rootDir = __dirname;
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function startProcess(name, args, cwd) {
    const child = spawn(npmCmd, args, {
        cwd,
        stdio: "inherit",
        shell: isWin
    });

    child.on("exit", (code) => {
        if (code !== null && code !== 0) {
            console.error(`[${name}] exited with code ${code}`);
        }
    });

    return child;
}

const serverProc = startProcess("API Server", ["start"], path.join(rootDir, "server"));
const frontendProc = startProcess("Vite Frontend", ["run", "dev"], path.join(rootDir, "frontend"));

function shutdown() {
    serverProc.kill();
    frontendProc.kill();
    process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
