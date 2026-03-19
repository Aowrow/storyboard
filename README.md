# 分镜 JSON 工作台

将中文分镜整理为英文 JSON，适配 NanoBananaPro 的 2x2 分镜工作流。

## 功能

- 2×2 分镜输入
- 本地生成 JSON
- Gemini 原生 API 生成
- `grid_aspect_ratio` 下拉配置
- API 配置自动持久化
- 导出 `system-prompt.md`

## 本地运行

```bash
npm install
npm run dev
```

默认访问：`http://localhost:5173`

## 构建

```bash
npm run build
npm run preview
```

## GitHub Pages 部署

本项目已配置 GitHub Actions 自动部署。

### 启用方式

1. 将代码推送到 GitHub 仓库
2. 打开仓库 `Settings -> Pages`
3. `Source` 选择 `GitHub Actions`
4. 推送到 `main` 分支后自动部署

部署地址通常为：

`https://<你的用户名>.github.io/<仓库名>/`

## 说明

- API Key 仅保存在浏览器 localStorage
- Gemini API 使用原生 `generateContent` 接口
- API 模式下不启用手动一致性约束
