import fs from "fs";
import path from "path";

const src = path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm");
const destDir = path.join(process.cwd(), "resources");
const dest = path.join(destDir, "sql-wasm.wasm");

if (!fs.existsSync(src)) {
  console.warn("[copy-wasm] sql-wasm.wasm not found at", src);
  process.exit(0);
}
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
console.log("[copy-wasm] copied to", dest);
