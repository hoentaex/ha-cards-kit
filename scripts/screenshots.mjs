// Renders the demo page at a fixed time (20 Nov 2026, 19:00 Berlin) and saves the README screenshots: the three demo
// sections in light and dark, the Proxmox section with an unavailable CPU sensor, the animation section, the chips, the buttons and
// the link buttons with checks.
// Usage: npm run screenshots
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const server = serve();
await new Promise((resolve, reject) => server.once("listening", resolve).once("error", reject));
const port = server.address().port;
const browser = await chromium.launch();
const TIME = new Date("2026-11-20T19:00:00+01:00");
const shot = (name) => `${root}screenshots/${name}.png`;

try {
  for (const [query, suffix] of [
    ["", ""],
    ["&cpuOff=1", "-unavailable"],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 2600 },
      deviceScaleFactor: 2,
      timezoneId: "Europe/Berlin",
    });
    page.on("pageerror", (err) => console.error("page error:", err.message));
    await page.clock.setFixedTime(TIME);
    await page.goto(`http://127.0.0.1:${port}/demo/?lang=de${query}`);
    await page.locator("#light cards-kit-kpi-tile").first().waitFor();
    await page.waitForTimeout(300);
    for (const theme of ["light", "dark"]) {
      const sections = page.locator(`#${theme} .group[data-group="kpi"] .section`);
      if (suffix) {
        await sections.nth(2).screenshot({ path: shot(`server${suffix}-${theme}`) });
        console.log(`saved screenshots/server${suffix}-${theme}.png`);
        await sections.nth(3).screenshot({ path: shot(`trend${suffix}-${theme}`) });
        console.log(`saved screenshots/trend${suffix}-${theme}.png`);
        await page
          .locator(`#${theme} .group[data-group="gauge"]`)
          .screenshot({ path: shot(`gauges${suffix}-${theme}`) });
        console.log(`saved screenshots/gauges${suffix}-${theme}.png`);
        continue;
      }
      await page.locator(`#${theme} .group[data-group="kpi"]`).screenshot({ path: shot(`sections-${theme}`) });
      console.log(`saved screenshots/sections-${theme}.png`);
      await sections.nth(3).screenshot({ path: shot(`trend-${theme}`) });
      console.log(`saved screenshots/trend-${theme}.png`);
      await page.locator(`#${theme} .group[data-group="gauge"]`).screenshot({ path: shot(`gauges-${theme}`) });
      console.log(`saved screenshots/gauges-${theme}.png`);
    }
    await page.close();
  }
  // The animation section: no fixed clock, the effects need a moment to spread.
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 }, deviceScaleFactor: 2 });
  page.on("pageerror", (err) => console.error("page error:", err.message));
  await page.goto(`http://127.0.0.1:${port}/demo/?lang=de`);
  for (const theme of ["light", "dark"]) {
    const group = page.locator(`#${theme} .group[data-group="motion"]`);
    await group.scrollIntoViewIfNeeded();
    await page.waitForTimeout(4000);
    await group.screenshot({ path: shot(`motion-${theme}`) });
    console.log(`saved screenshots/motion-${theme}.png`);
  }
  // The chips: with the Störfall switch on (window open, battery low), still (reduced motion stops the pulse).
  const chips = await browser.newPage({
    viewport: { width: 1100, height: 2600 },
    deviceScaleFactor: 2,
    timezoneId: "Europe/Berlin",
    reducedMotion: "reduce",
  });
  chips.on("pageerror", (err) => console.error("page error:", err.message));
  await chips.clock.setFixedTime(TIME);
  await chips.goto(`http://127.0.0.1:${port}/demo/?lang=de&cpuOff=1`);
  await chips.locator("#light cards-kit-chips").first().waitFor();
  await chips.waitForTimeout(300);
  for (const theme of ["light", "dark"]) {
    await chips.locator(`#${theme} .group[data-group="chips"]`).screenshot({ path: shot(`chips-${theme}`) });
    console.log(`saved screenshots/chips-${theme}.png`);
  }
  // Link buttons with checks, still in the Störfall state.
  for (const theme of ["light", "dark"]) {
    await chips.locator(`#${theme} .group[data-group="status"]`).screenshot({ path: shot(`status-${theme}`) });
    console.log(`saved screenshots/status-${theme}.png`);
  }
  // The buttons, without the Störfall switch.
  await chips.goto(`http://127.0.0.1:${port}/demo/?lang=de`);
  await chips.locator("#light cards-kit-button").first().waitFor();
  await chips.waitForTimeout(300);
  for (const theme of ["light", "dark"]) {
    await chips.locator(`#${theme} .group[data-group="buttons"]`).screenshot({ path: shot(`buttons-${theme}`) });
    console.log(`saved screenshots/buttons-${theme}.png`);
  }
} finally {
  await browser.close();
  server.close();
}
