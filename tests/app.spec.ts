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
  await page.getByRole("tab", { name: "手动搭配" }).click();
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
  await expect(page.getByRole("tab", { name: "懒人模式" })).toBeVisible();
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
});

test("lazy mode generates a full-day plate and supports substitutes", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);
  await page.getByRole("link", { name: "营养与搭配" }).click();
  await expect(page.getByRole("tab", { name: "懒人模式" })).toBeVisible();
  await expect(page.getByLabel("今日白色餐盘")).toBeVisible();

  await page.getByRole("button", { name: "一键搭配" }).click();
  await expect(page.getByRole("button", { name: "清除自动搭配" })).toBeVisible();
  expect(await page.locator(".plate-token").count()).toBeGreaterThanOrEqual(8);

  await page.locator(".plate-token").first().click();
  await expect(page.getByRole("button", { name: "换一种" })).toBeVisible();
  await page.getByRole("button", { name: "换一种" }).click();
  await expect(page.getByRole("heading", { name: /替换/ })).toBeVisible();
});

test("full food library can add a custom food", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);
  await page.getByRole("link", { name: "营养与搭配" }).click();
  await page.getByRole("tab", { name: "食物库" }).click();
  await page.getByRole("button", { name: /完整食物库/ }).click();
  await page.getByRole("button", { name: "添加新食物" }).click();

  await page.getByLabel("食物名称").fill("清炒莴笋");
  await page.getByLabel("一份是多少克").fill("120");
  await page.getByLabel("能量 / kcal").fill("55");
  await page.getByLabel("蛋白质 / g").fill("1.2");
  await page.getByLabel("碳水化合物 / g").fill("5");
  await page.getByLabel("脂肪 / g").fill("3");
  await page.getByLabel("膳食纤维 / g").fill("2");
  await page.getByLabel("钙 / mg").fill("32");
  await page.getByLabel("铁 / mg").fill("0.8");
  await page.getByLabel("维生素 C / mg").fill("8");
  await page.getByLabel("叶酸 / μg").fill("26");
  await page.getByLabel("Omega-3 / g").fill("0.1");
  await page.getByLabel("主要作用").fill("口感清爽，适合作为日常蔬菜。");
  await page.getByRole("button", { name: "保存食物" }).click();

  await expect(page.getByText("清炒莴笋", { exact: true })).toBeVisible();
});

test("tea can be opened for details and added to water", async ({ page }) => {
  await page.goto("/");
  await completeOnboarding(page);
  await page.getByRole("link", { name: "营养与搭配" }).click();
  await page.getByRole("tab", { name: "茶饮滋补" }).click();
  await expect(page.getByText("金银花", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "利弊与用法" }).first().click();
  await expect(page.getByRole("heading", { name: "风险与注意" })).toBeVisible();
  await page.getByRole("button", { name: "加入饮水 +250ml" }).click();
  await page.getByRole("button", { name: "关闭" }).last().click();
  await expect(
    page.getByRole("button", { name: "已喝 1 杯" }).first()
  ).toBeVisible();
});
