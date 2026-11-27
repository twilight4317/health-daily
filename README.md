# 健康日常

一个本地优先的个人健康 PWA，用于管理营养目标、每日状态、常见中式食物和餐盘搭配。电脑浏览器与手机都可以使用，数据默认只保存在当前浏览器。

## 功能

- 按个人档案估算每日能量、蛋白质、纤维、饮水和主要微量营养素参考值
- 记录睡眠、饮水、步数、心情、精力与身体感受
- 搜索 80 种常见中式食物，查看营养、作用、标签和注意事项
- 按常用份量或克数搭配食物，实时查看营养合计
- 根据营养缺口、收藏、近期饮食和忌口给出搭配建议
- 查看 14 天趋势、本周食物节律和 28 天记录情况
- 导出和导入 JSON 备份
- 安装为 PWA，支持离线打开

## 本地运行

需要 Node.js 20 或更高版本。

```powershell
npm.cmd install
npm.cmd run dev
```

浏览器打开终端显示的地址。生产构建与检查：

```powershell
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
```

浏览器端到端测试首次运行前需要安装 Chromium：

```powershell
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

## 发布到 GitHub Pages

1. 在 GitHub 创建一个公开仓库，例如 `health-daily`。
2. 将本项目提交到该仓库的 `main` 分支。
3. 打开仓库的 `Settings → Pages`，将 Source 设为 `GitHub Actions`。
4. 推送后等待 `Deploy to GitHub Pages` 工作流完成。
5. 手机打开 Pages 地址后，通过浏览器菜单添加到主屏幕；电脑可加入收藏栏。

应用使用 Hash Router，刷新子页面不会出现 404。个人健康记录不会进入仓库，也不会随代码发布。

## 数据说明

营养目标根据常见成人公式和《中国居民膳食指南》《中国居民膳食营养素参考摄入量》中的一般建议整理，只用于日常健康管理，不替代医生或注册营养师的建议。食物营养值以每 100 克可食部记录，实际数值会因品种、产地和烹饪方式变化。

餐盘照片来自 Anna Pelzer，通过 Unsplash 使用。
