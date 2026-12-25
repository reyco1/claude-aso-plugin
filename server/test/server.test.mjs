// Runs the built server the way Claude does, with no Apple login, and checks that the safety locks hold.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), "../dist/server.mjs");
const WRITES = {
  asc_update_name_subtitle: { appInfoLocalizationId: "1", name: "x" },
  asc_update_version_text: { versionLocalizationId: "1", keywords: "x" },
  asc_add_locale: { appInfoId: "1", versionId: "1", locale: "es-MX", name: "x", description: "x" },
  asc_create_version: { appId: "1", versionString: "2.0" },
  asc_respond_review: { reviewId: "1", responseBody: "x" },
  asc_upload_screenshot: { versionLocalizationId: "1", displayType: "APP_IPHONE_67", filePath: "x.png" },
};

function call(dotenv, args) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "aso-"));
  if (dotenv) fs.writeFileSync(path.join(cwd, ".env"), dotenv);
  const child = spawn(process.execPath, [SERVER], { cwd, env: { PATH: process.env.PATH } });
  const send = (m) => child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n");
  const names = Object.keys(WRITES), out = {};
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error("server did not answer")); }, 10000);
    let buf = "";
    child.stdout.on("data", (d) => {
      buf += d;
      for (let i; (i = buf.indexOf("\n")) >= 0; buf = buf.slice(i + 1)) {
        const m = JSON.parse(buf.slice(0, i));
        if (m.id > 0) out[names[m.id - 1]] = m.result.content[0].text;
        if (Object.keys(out).length === names.length) { clearTimeout(timer); child.kill(); fs.rmSync(cwd, { recursive: true, force: true }); return resolve(out); }
      }
    });
    send({ id: 0, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
    send({ method: "notifications/initialized" });
    names.forEach((name, i) => send({ id: i + 1, method: "tools/call", params: { name, arguments: { ...WRITES[name], ...args } } }));
  });
}

test("no change goes through without confirm", async () => {
  for (const [name, text] of Object.entries(await call("", {}))) assert.match(text, /Write not confirmed/, name);
});

for (const line of ["ASO_READ_ONLY=true", "ASO_READ_ONLY=true   # remove this later", 'ASO_READ_ONLY="true" # note', "ASO_READ_ONLY=TRUE", "ASO_READ_ONLY=1"])
  test(`read only blocks every change: ${line}`, async () => {
    for (const [name, text] of Object.entries(await call(line, { confirm: true }))) assert.match(text, /Writes are disabled/, name);
  });
