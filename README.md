# DeepSeek Monitor

一个轻量的 Windows 桌面小工具，用于监控 DeepSeek API 账户余额，并根据余额变化估算 Token 用量。

<div align="center">
  <img src="resources/icon.png" width="120" alt="DeepSeek Monitor icon" />
  <br />
  <br />
  <img src="https://img.shields.io/badge/Electron-35.x-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
  <img src="https://img.shields.io/badge/platform-Windows-blue?logo=windows" alt="Windows" />
</div>

## Preview

![DeepSeek Monitor preview](ui-modern-preview.png)

## Features

- 账户余额监控：定时查询 DeepSeek API 余额。
- Token 用量估算：根据余额变化估算 Token 消耗。
- 今日与本月统计：快速查看近期使用情况。
- 余额趋势图：用 ECharts 展示余额变化。
- 系统托盘：关闭窗口后可在后台继续运行。
- 低余额提醒：余额低于阈值时发送 Windows 通知。
- 数据导出与清除：支持导出本地统计数据。
- 现代小窗 UI：适合长期放在桌面边缘查看。

## Tech Stack

- Electron
- React
- TypeScript
- Vite
- Tailwind CSS
- ECharts
- electron-builder

## Requirements

- Windows 10/11
- Node.js 18+
- npm 9+

## Development

```bash
npm install
npm run dev
```

开发模式会同时启动 Vite 和 Electron。

## Build

```bash
npm run build
npm run dist:win
```

构建产物会输出到 `dist-release/`：

- `DeepSeek Monitor Setup 1.0.0.exe`：安装版
- `DeepSeek Monitor-Portable-1.0.0-x64.exe`：免安装便携版

> 注意：如果没有代码签名证书，Windows 可能会提示“未知发布者”。这是未签名桌面应用的正常现象。

## Usage

1. 打开应用。
2. 进入“设置”页面。
3. 输入 DeepSeek API Key。
4. 返回“概览”页面查看余额、今日用量、本月用量和余额趋势。
5. 关闭窗口后，应用会根据设置最小化到系统托盘。

## API

本项目使用 DeepSeek 官方余额接口：

```text
GET https://api.deepseek.com/user/balance
```

项目不会上传你的 API Key。API Key 保存在本机 Electron 本地存储中。

## Project Structure

```text
deepseek-monitor/
├─ resources/              # 应用图标与托盘图标
├─ src/
│  ├─ main/                # Electron 主进程
│  ├─ preload/             # contextBridge 桥接
│  ├─ renderer/            # React 渲染进程
│  └─ shared/              # 主进程与渲染进程共享类型/常量
├─ electron-builder.yml    # 打包配置
├─ package.json
└─ vite.config.ts
```

## Release

建议不要把 `dist-release/` 直接提交到仓库。发布安装包时，请在 GitHub Releases 中上传：

- `dist-release/DeepSeek Monitor Setup 1.0.0.exe`
- `dist-release/DeepSeek Monitor-Portable-1.0.0-x64.exe`

## License

[MIT](LICENSE)
