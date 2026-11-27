import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const url = process.argv[2] ?? "https://twilight4317.github.io/health-daily/";
const profileDir = await mkdtemp(join(tmpdir(), "health-daily-profile-"));

let context = await chromium.launchPersistentContext(profileDir, {
  headless: true,
  executablePath,
  viewport: { width: 1280, height: 900 }
});
let page = context.pages()[0] ?? (await context.newPage());
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.getByLabel("身高").fill("165");
await page.getByLabel("体重").fill("58");
await page.getByRole("button", { name: "继续" }).click();
await page.getByRole("button", { name: "继续" }).click();
await page.getByRole("button", { name: "开始使用" }).click();
await page.getByRole("heading", { name: /先照顾好/ }).waitFor();
const savedProfile = await page.evaluate(() =>
  localStorage.getItem("health-daily:app-data:v1")
);
await context.close();

context = await chromium.launchPersistentContext(profileDir, {
  headless: true,
  executablePath,
  viewport: { width: 1280, height: 900 }
});
page = context.pages()[0] ?? (await context.newPage());
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(500);
const onboardingVisible = await page
  .getByRole("heading", { name: "先认识一下你" })
  .isVisible()
  .catch(() => false);
const todayVisible = await page
  .getByRole("heading", { name: /先照顾好/ })
  .isVisible()
  .catch(() => false);

console.log(
  JSON.stringify({
    profileStored: Boolean(savedProfile),
    onboardingVisibleAfterRestart: onboardingVisible,
    todayVisibleAfterRestart: todayVisible
  })
);

if (!savedProfile || onboardingVisible || !todayVisible) {
  process.exitCode = 1;
}

await context.close();
