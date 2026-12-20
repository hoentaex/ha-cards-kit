// Records the demo's animation section, light and dark side by side, as the README's moving picture
// screenshots/motion.webp. Usage: npm run clip (needs img2webp: brew install webp; PORT=8797 while the demo runs)
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const out = fileURLToPath(new URL("../screenshots/motion.webp", import.meta.url));
const FPS = 12;
// Slider positions over time [second, value]: up, down and back, so that the last frame fits the first.
const STEPS = [
  [1.5, 92],
  [4, 22],
  [6.5, 62],
];
const SECONDS = 8.5;

const server = serve();
await new Promise((resolve, reject) => server.once("listening", resolve).once("error", reject));
const browser = await chromium.launch();
const dir = mkdtempSync(join(tmpdir(), "kit-clip-"));
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  page.on("pageerror", (err) => console.error("page error:", err.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/demo/?lang=de`);
  await page.locator('#light .group[data-group="motion"]').waitFor();
  // Only the animation section, from the top of the window.
  await page.addStyleTag({ content: '.group:not([data-group="motion"]), .bar { display: none !important; }' });
  const box = await page.locator('#light .group[data-group="motion"]').boundingBox();
  await page.setViewportSize({ width: 1100, height: Math.ceil(box.height) + 24 });
  await page.evaluate((y) => scrollTo(0, y), box.y - 8);
  await page.waitForTimeout(3000);

  const frames = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    frames.push({ data, at: metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "png" });
  let now = 0;
  for (const [at, value] of STEPS) {
    await page.waitForTimeout((at - now) * 1000);
    now = at;
    await page.locator("#level").evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input"));
    }, value);
  }
  await page.waitForTimeout((SECONDS - now) * 1000);
  await cdp.send("Page.stopScreencast");

  // Even steps: for each the frame shown at that time.
  const start = frames[0].at;
  const files = [];
  for (let i = 0; i < SECONDS * FPS; i++) {
    const frame = frames.findLast((f) => f.at - start <= i / FPS) ?? frames[0];
    files.push(join(dir, `${String(i).padStart(4, "0")}.png`));
    writeFileSync(files.at(-1), Buffer.from(frame.data, "base64"));
  }
  const delay = String(Math.round(1000 / FPS));
  execFileSync("img2webp", [
    "-loop",
    "0",
    "-lossy",
    "-kmax",
    "12",
    "-q",
    "88",
    "-m",
    "4",
    "-d",
    delay,
    ...files,
    "-o",
    out,
  ]);
  console.log(`saved screenshots/motion.webp (${files.length} frames from ${frames.length})`);
} finally {
  rmSync(dir, { recursive: true, force: true });
  await browser.close();
  server.close();
}
