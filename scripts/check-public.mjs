import { chromium } from "playwright";

const url = process.argv[2];
if (!url) throw new Error("Pass the public URL as the first argument.");

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
const title = await page.title();
await page.waitForSelector("#root", { state: "visible", timeout: 30000 });

if (await page.getByLabel("身高").isVisible().catch(() => false)) {
  await page.getByLabel("身高").fill("165");
  await page.getByLabel("体重").fill("58");
  await page.getByRole("button", { name: "继续" }).click();
  await page.getByRole("button", { name: "继续" }).click();
  await page.getByRole("button", { name: "开始使用" }).click();
}

await page.getByRole("link", { name: "营养" }).click();
await page.getByRole("button", { name: "一键搭配" }).waitFor();
const lazyVisible = true;
await page.getByRole("button", { name: "一键搭配" }).click();
await page.getByRole("button", { name: "清除自动搭配" }).waitFor();
const plateTokenCount = await page.locator(".plate-token").count();
await page.getByRole("tab", { name: "茶饮滋补" }).click();
const wellnessVisible = await page
  .getByText("金银花", { exact: true })
  .first()
  .isVisible();

console.log(
  JSON.stringify({
    status: response?.status(),
    title,
    lazyVisible,
    plateTokenCount,
    wellnessVisible
  })
);

if (
  response?.status() !== 200 ||
  title !== "健康日常" ||
  !lazyVisible ||
  plateTokenCount < 8 ||
  !wellnessVisible
) {
  process.exitCode = 1;
}

await browser.close();
