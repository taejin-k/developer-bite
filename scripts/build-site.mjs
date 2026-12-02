import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import "./build-resume-content.mjs";

const quality = spawnSync("npm", ["run", "quality"], {
  cwd: new URL("..", import.meta.url),
  encoding: "utf8",
  stdio: "inherit",
});
if (quality.status !== 0) process.exit(quality.status ?? 1);

const root = new URL("..", import.meta.url);
const dist = new URL("../dist/", import.meta.url);
const files = [
  "app.js",
  "resume.js",
  "resume-content.json",
  "icon.svg",
  "index.html",
  "manifest.webmanifest",
  "notion_technical_questions_final.txt",
  "styles.css",
  "sw.js",
];

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const file of files) {
  await cp(new URL(`../${file}`, import.meta.url), new URL(file, dist));
}
console.log(`Built ${files.length} production files in dist/.`);

// GitHub Pages serves this project below /developer-bite/.
if (process.env.DEPLOY_TARGET === "github-pages") {
  const base = "/developer-bite/";
  for (const file of ["index.html", "app.js", "resume.js", "sw.js", "manifest.webmanifest"]) {
    const path = new URL(file, dist);
    let source = await readFile(path, "utf8");
    source = source.replace(/(["'])\/(?!\/)/g, `$1${base}`);
    if (file === "sw.js") source = source.replace(`${base}api/`, "/api/");
    if (file === "app.js") {
      source = source.replace("`/api/sync-state?id=", "`https://interview-bite.vercel.app/api/sync-state?id=");
    }
    await writeFile(path, source);
  }
  await writeFile(new URL(".nojekyll", dist), "");
}
