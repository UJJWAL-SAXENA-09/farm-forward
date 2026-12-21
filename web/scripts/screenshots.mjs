import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(
  new URL("../../docs/screenshots/", import.meta.url),
);
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await desktop.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await desktop.screenshot({
    path: output + "dashboard-desktop.png",
    fullPage: true,
  });
  await desktop.getByRole("button", { name: "Crop explorer" }).click();
  await desktop.getByRole("button", { name: "Coffee" }).click();
  await desktop.screenshot({
    path: output + "crop-explorer.png",
    fullPage: true,
  });

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  await mobile.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await mobile.screenshot({
    path: output + "dashboard-mobile.png",
    fullPage: true,
  });
  await desktop.close();
  await mobile.close();
} finally {
  await browser.close();
}
