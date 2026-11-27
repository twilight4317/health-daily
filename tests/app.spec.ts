import { expect, test, type Page } from "@playwright/test";

async function completeOnboarding(page: Page) {
  await expect(page.getByRole("heading", { name: "先认识一下你" })).toBeVisible();
  await page.getByLabel("身高").fill("165");
  await page.getByLabel("体重").fill("58");
  await page.getByRole("button", { name: "继续" }).click();
  await expect(page.getByRole("heading", { name: "确定生活节奏" })).toBeVisible();
  await page.getByText("轻度活动", { exact: true }).click();
  await page.getByRole("button", { name: "继续" }).click();
  await expect(page.getByRole("heading", { name: "记住你的饮食偏好" })).toBeVisible();
  await page.getByRole("button", { name: "开始使用" }).click();
  await expect(page.getByRole("heading", { name: /先照顾好/ })).toBeVisible();
}

test("first visit creates a profile and persists a daily water record", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);

  await page.getByRole("button", { name: "喝水 +250 ml" }).click();
  await expect(page.getByText("250", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("250", { exact: true }).first()).toBeVisible();
});

test("meal builder adds a food and updates the nutrition summary", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);
  await page.getByRole("link", { name: "营养与搭配" }).click();
  await expect(page.getByRole("heading", { name: "吃得清楚，也吃得自在" })).toBeVisible();
  await page.getByRole("button", { name: "添加米饭" }).click();
  await expect(page.getByText("已选食物")).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "米饭克数" })).toHaveValue("150");
  await expect(page.getByText("1 种食物")).toBeVisible();
});

test("settings exports a local JSON backup", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);
  await page.getByRole("link", { name: "档案与设置" }).click();
  await expect(page.getByRole("heading", { name: "你的档案与数据" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 JSON 备份" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain("健康日常备份");
});

test("mobile layout has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await completeOnboarding(page);
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth
  }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport + 1);
  await page.getByRole("link", { name: "营养" }).click();
  await expect(page.getByRole("tab", { name: "餐盘搭配" })).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});
