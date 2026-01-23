const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "src", "db", "migrations");
const distDir = path.join(__dirname, "..", "dist", "db", "migrations");

if (!fs.existsSync(srcDir)) {
  console.warn("No migrations directory found, skipping asset copy.");
  process.exit(0);
}

fs.mkdirSync(distDir, { recursive: true });
for (const file of fs.readdirSync(srcDir)) {
  const src = path.join(srcDir, file);
  const dest = path.join(distDir, file);
  fs.copyFileSync(src, dest);
}

console.log("Copied migrations to dist/db/migrations");
