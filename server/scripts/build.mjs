// Bundles the server into dist/server.mjs and collects the license notices of everything that ended up in it.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const { metafile } = await build({
  entryPoints: ["src/index.js"], bundle: true, platform: "node", format: "esm", target: "node18", outfile: "dist/server.mjs", metafile: true,
  banner: { js: "import{createRequire}from'module';const require=createRequire(import.meta.url);" },
});

const bundled = Object.entries(metafile.outputs["dist/server.mjs"].inputs).filter(([, v]) => v.bytesInOutput > 0).map(([f]) => f);
const dirs = new Set(bundled.map((f) => f.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0]).filter(Boolean));
const notices = [...dirs].sort().map((dir) => {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  const file = fs.readdirSync(dir).find((f) => /^(licen[sc]e|copying)/i.test(f));
  if (!file) throw new Error(`No license file in ${dir}. Add its notice by hand before shipping.`);
  return `${pkg.name} ${pkg.version} (${pkg.license})\n\n${fs.readFileSync(path.join(dir, file), "utf8").trim()}`;
});
fs.writeFileSync("dist/THIRD_PARTY_LICENSES.txt", `dist/server.mjs includes code from these packages.\n\n${notices.join("\n\n" + "-".repeat(72) + "\n\n")}\n`);
console.log(`Built dist/server.mjs with ${notices.length} license notices.`);
