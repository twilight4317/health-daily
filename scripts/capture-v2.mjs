import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
await mkdir("artifacts/screenshots", { recursive: true });

await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
if (await page.getByLabel("身高").isVisible().catch(() => false)) {
  await page.getByLabel("身高").fill("165");
  await page.getByLabel("体重").fill("58");
  await page.getByRole("button", { name: "继续" }).click();
  await page.getByRole("button", { name: "继续" }).click();
  await page.getByRole("button", { name: "开始使用" }).click();
}
await page.getByRole("link", { name: "营养与搭配" }).click();
await page.getByRole("tab", { name: "懒人模式" }).waitFor();
await page.waitForTimeout(500);
await page.screenshot({
  path: "artifacts/screenshots/v2-lazy-before.png",
  fullPage: true
});

await page.getByRole("button", { name: "一键搭配" }).click();
await page.waitForTimeout(1400);
await page.screenshot({
  path: "artifacts/screenshots/v2-lazy-after.png",
  fullPage: true
});

await page.getByRole("tab", { name: "食物库" }).click();
await page.waitForTimeout(300);
await page.screenshot({
  path: "artifacts/screenshots/v2-library.png",
  fullPage: true
});
await page.getByRole("button", { name: "完整食物库" }).click();
await page.getByRole("button", { name: "添加新食物" }).click();
await page.waitForTimeout(300);
await page.screenshot({
  path: "artifacts/screenshots/v2-add-food.png",
  fullPage: false
});
await page.getByRole("button", { name: "关闭" }).click();

await page.getByRole("tab", { name: "茶饮滋补" }).click();
await page.waitForTimeout(300);
await page.screenshot({
  path: "artifacts/screenshots/v2-wellness.png",
  fullPage: true
});

await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole("tab", { name: "懒人模式" }).click();
await page.waitForTimeout(300);
await page.screenshot({
  path: "artifacts/screenshots/v2-lazy-mobile.png",
  fullPage: true
});
await page.locator(".white-plate").screenshot({
  path: "artifacts/screenshots/v2-mobile-plate.png"
});

console.log(JSON.stringify({ errors }));
await browser.close();
