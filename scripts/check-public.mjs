import { chromium } from "playwright";

const url = process.argv[2];
if (!url) throw new Error("Pass the public URL as the first argument.");

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, executablePath });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector("#root", { state: "visible", timeout: 30000 });
const title = await page.title();
const onboardingVisible = await page
  .getByRole("heading", { name: "先认识一下你" })
  .isVisible();

console.log(
  JSON.stringify({
    status: response?.status(),
    title,
    onboardingVisible
  })
);

if (response?.status() !== 200 || title !== "健康日常" || !onboardingVisible) {
  process.exitCode = 1;
}

await browser.close();
