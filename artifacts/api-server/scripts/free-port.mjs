import { readFileSync, readdirSync } from "fs";

const port = Number(process.env["PORT"] ?? 8080);
const hexPort = port.toString(16).padStart(4, "0").toUpperCase();

function getInodesOnPort() {
  const inodes = new Set();
  for (const proto of ["tcp", "tcp6"]) {
    try {
      const content = readFileSync(`/proc/net/${proto}`, "utf8");
      for (const line of content.split("\n").slice(1)) {
        const parts = line.trim().split(/\s+/);
        if (!parts[1]) continue;
        const localPort = parts[1].split(":").at(-1);
        if (
          localPort &&
          localPort.toUpperCase() === hexPort &&
          parts[9] &&
          parts[9] !== "0"
        ) {
          inodes.add(parts[9]);
        }
      }
    } catch {}
  }
  return inodes;
}

function findPidsForInodes(inodes) {
  const pids = new Set();
  let procEntries;
  try {
    procEntries = readdirSync("/proc").filter((d) => /^\d+$/.test(d));
  } catch {
    return pids;
  }
  for (const pid of procEntries) {
    try {
      const fdInfoDir = `/proc/${pid}/fdinfo`;
      let fdInfoEntries;
      try {
        fdInfoEntries = readdirSync(fdInfoDir);
      } catch {
        continue;
      }
      for (const fd of fdInfoEntries) {
        try {
          const info = readFileSync(`${fdInfoDir}/${fd}`, "utf8");
          const inoMatch = info.match(/^ino:\s*(\d+)/m);
          if (inoMatch && inodes.has(inoMatch[1])) {
            pids.add(Number(pid));
            break;
          }
        } catch {}
      }
    } catch {}
  }
  return pids;
}

const inodes = getInodesOnPort();

if (inodes.size > 0) {
  const pids = findPidsForInodes(inodes);
  for (const pid of pids) {
    try {
      process.kill(pid, "SIGTERM");
      process.stderr.write(`[free-port] Sent SIGTERM to pid ${pid} holding port ${port}\n`);
    } catch (err) {
      process.stderr.write(`[free-port] Failed to kill pid ${pid}: ${err.message}\n`);
    }
  }
  if (pids.size > 0) {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}
