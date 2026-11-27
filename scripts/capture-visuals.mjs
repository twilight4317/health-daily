import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await mkdir("artifacts/screenshots", { recursive: true });

await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
await page.screenshot({
  path: "artifacts/screenshots/desktop-onboarding.png",
  fullPage: true
});

await page.getByLabel("身高").fill("165");
await page.getByLabel("体重").fill("58");
await page.getByRole("button", { name: "继续" }).click();
await page.getByText("轻度活动", { exact: true }).click();
await page.getByRole("button", { name: "继续" }).click();
await page.getByRole("button", { name: "开始使用" }).click();
await page.waitForTimeout(500);
await page.screenshot({
  path: "artifacts/screenshots/desktop-today.png",
  fullPage: true
});

await page.getByRole("link", { name: "营养与搭配" }).click();
await page.waitForTimeout(400);
await page.screenshot({
  path: "artifacts/screenshots/desktop-nutrition.png",
  fullPage: true
});

await page.getByRole("link", { name: "趋势回顾" }).click();
await page.waitForTimeout(500);
await page.screenshot({
  path: "artifacts/screenshots/desktop-trends.png",
  fullPage: true
});

await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
await page.waitForTimeout(300);
await page.screenshot({
  path: "artifacts/screenshots/mobile-today.png",
  fullPage: true
});

await page.getByRole("link", { name: "营养" }).click();
await page.waitForTimeout(400);
await page.screenshot({
  path: "artifacts/screenshots/mobile-nutrition.png",
  fullPage: true
});

await browser.close();
