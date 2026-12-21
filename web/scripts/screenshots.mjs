import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(
  new URL("../../docs/screenshots/", import.meta.url),
);
const baseUrl = process.env.FARM_FORWARD_URL || "http://127.0.0.1:5173/";
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await desktop.goto(baseUrl, { waitUntil: "networkidle" });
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
  await desktop.getByRole("button", { name: "Crop recommendation" }).click();
  await desktop.getByRole("button", { name: "Use sample values" }).click();
  await desktop.getByRole("button", { name: "Suggest a crop" }).click();
  await desktop.getByRole("heading", { name: "Rice" }).waitFor();
  await desktop.screenshot({
    path: output + "crop-recommendation.png",
    fullPage: true,
  });

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  await mobile.goto(baseUrl, { waitUntil: "networkidle" });
  await mobile.screenshot({
    path: output + "dashboard-mobile.png",
    fullPage: true,
  });
  await desktop.close();
  await mobile.close();
} finally {
  await browser.close();
}
