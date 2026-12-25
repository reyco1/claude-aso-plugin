// Load ./.env (or ASO_ENV_FILE) without overriding variables already set.
import fs from "node:fs";
import path from "node:path";

const f = process.env.ASO_ENV_FILE || path.join(process.cwd(), ".env");
if (fs.existsSync(f)) {
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    // A note after the value ("true  # try it safely") is not part of the value.
    const quoted = m[2].match(/^(["'])(.*?)\1\s*(?:#.*)?$/);
    const v = quoted ? quoted[2] : m[2].replace(/(^|\s)#.*$/, "").trim();
    if (process.env[m[1]] === undefined && v !== "") process.env[m[1]] = v;
  }
}
