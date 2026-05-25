import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();

function removeIfExists(targetPath) {
  if (fs.existsSync(targetPath)) {
    if (process.platform === "win32") {
      try {
        const user = execSync("whoami", { encoding: "utf8" }).trim();
        execSync(`icacls "${targetPath}" /grant "${user}:(OI)(CI)F" /T /C`, { stdio: "ignore" });
      } catch {
        // Ignore ACL repair failures and try normal remove.
      }
    }
    try {
      fs.rmSync(targetPath, { recursive: true, force: true });
    } catch (error) {
      console.warn(`Skip remove: ${targetPath}`, error instanceof Error ? error.message : error);
    }
  }
}

function removeJsFilesRecursive(dirPath) {
  if (!fs.existsSync(dirPath)) return;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      removeJsFilesRecursive(fullPath);
      continue;
    }
    if (entry.isFile() && fullPath.endsWith(".js")) {
      try {
        fs.rmSync(fullPath, { force: true });
      } catch (error) {
        console.warn(`Skip remove: ${fullPath}`, error instanceof Error ? error.message : error);
      }
    }
  }
}

removeJsFilesRecursive(path.join(root, "frontend", "src"));
removeIfExists(path.join(root, "frontend", "tsconfig.tsbuildinfo"));
removeIfExists(path.join(root, "backend", "dist"));
removeIfExists(path.join(root, "tmp_backend_out.log"));
removeIfExists(path.join(root, "tmp_backend_err.log"));
removeIfExists(path.join(root, "dev-run.log"));
removeIfExists(path.join(root, "start-local.log"));
removeIfExists(path.join(root, "logs"));

console.log("Clean complete.");
