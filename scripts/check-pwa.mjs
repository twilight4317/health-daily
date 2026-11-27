import { chromium } from "playwright";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const url = process.argv[2] ?? "http://127.0.0.1:4174/";
const browser = await chromium.launch({ headless: true, executablePath });
const context = await browser.newContext();
const page = await context.newPage();

await page.goto(url, { waitUntil: "networkidle" });
const manifest = await page.evaluate(async () => {
  const href = document.querySelector('link[rel="manifest"]')?.getAttribute("href");
  return href ? (await fetch(href)).json() : null;
});
const registration = await page.evaluate(async () => {
  const result = await navigator.serviceWorker.ready;
  return Boolean(result.active);
});

await context.setOffline(true);
await page.reload({ waitUntil: "domcontentloaded" });
const offlineTitle = await page.title();
const offlineRootVisible = await page.locator("#root").isVisible();

console.log(
  JSON.stringify({
    manifestName: manifest?.name,
    manifestLanguage: manifest?.lang,
    serviceWorkerActive: registration,
    offlineTitle,
    offlineRootVisible
  })
);

if (
  manifest?.name !== "健康日常" ||
  manifest?.lang !== "zh-CN" ||
  !registration ||
  offlineTitle !== "健康日常" ||
  !offlineRootVisible
) {
  process.exitCode = 1;
}

await browser.close();
