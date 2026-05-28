# DeepSeek Monitor

<div align="center">
  <img src="resources/icon.png" width="120" alt="DeepSeek Monitor Logo" />
  <br>
  <strong>DeepSeek API 余额与 Token 用量实时监控桌面应用</strong>
  <br>
  <br>
  <img src="https://img.shields.io/badge/Electron-35.x-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <br>
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
  <img src="https://img.shields.io/badge/platform-Windows-blue?logo=windows" alt="Windows" />
</div>

<br>

## 截图

> *(稍后添加截图)*

## 功能

- **余额实时监控** — 定时轮询 DeepSeek API，获取账户余额信息
- **用量追踪** — 通过余额变化自动估算 Token 消耗，记录每次用量
- **历史记录** — 按日/月汇总用量数据，支持历史查询
- **趋势图表** — 使用 ECharts 展示余额和用量变化趋势
- **低余额告警** — 余额低于设定阈值时弹出 Windows 原生通知
- **系统托盘常驻** — 最小化到托盘，后台持续监控，托盘图标悬停显示余额
- **自定义设置** — 可配置 API Key、轮询间隔、告警阈值等
- **暗色主题** — 默认暗色主题，适配 Windows 11 视觉风格

## 技术栈

| 层级 | 技术 |
|------|------|
| **桌面框架** | Electron 35 |
| **前端框架** | React 19 + TypeScript |
| **构建工具** | Vite 6 |
| **样式** | Tailwind CSS 4 |
| **图表** | ECharts 5 + echarts-for-react |
| **图标** | Lucide React |
| **本地存储** | electron-store |
| **打包** | electron-builder (NSIS 安装包 + 便携版) |

## 快速开始

### 前置要求

- Node.js 18+
- npm 9+

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/<你的用户名>/deepseek-monitor.git
cd deepseek-monitor

# 安装依赖
npm install

# 开发模式运行
npm run dev
```

开发模式下，Vite 开发服务器运行在 `localhost:5173`，Electron 窗口自动加载该地址。

### 构建

```bash
# 构建生产版本
npm run build

# 打包为安装包 + 便携版
npm run dist:win
```

构建产物位于 `dist-release/` 目录：
- `DeepSeek Monitor Setup 1.0.0.exe` — NSIS 安装包
- `DeepSeek Monitor-Portable-1.0.0-x64.exe` — 便携版（免安装）

## 使用说明

1. 启动应用后，在 **设置** 页面填入你的 DeepSeek API Key
2. 应用自动开始轮询余额，每 5 分钟（默认）检查一次
3. 在 **仪表盘** 页面查看当前余额、今日用量和趋势图表
4. 在 **历史** 页面查看详细的用量记录
5. 点击系统托盘图标可快速隐藏/显示窗口
6. 托盘右键菜单支持「立即检查余额」和「退出」

## 数据流

```
DeepSeek API
    ↕ 每 5 分钟轮询 GET /user/balance
api-poller.ts
    ↕ 计算余额变化 → 估算 Token 用量
electron-store (本地持久化)
    ↕ IPC 推送事件
React 渲染进程 (UI 更新)
```

## API 参考

本项目使用 DeepSeek 官方 API 端点：

- `GET https://api.deepseek.com/user/balance` — 查询账户余额

响应格式：
```json
{
  "balance_infos": [
    {
      "total_balance": 100.00,
      "granted_balance": 50.00,
      "topped_up_balance": 50.00
    }
  ]
}
```

### 模型定价（元/百万 Token）

| 模型 | 输入 | 输出 |
|------|------|------|
| deepseek-chat (V3) | ¥2 | ¥8 |
| deepseek-reasoner (R1) | ¥4 | ¥16 |

## 项目结构

```
deepseek-monitor/
├── package.json
├── vite.config.ts              # Vite 配置
├── electron-builder.yml        # electron-builder 打包配置
├── tsconfig.json               # 渲染进程 TS 配置
├── tsconfig.node.json          # 主进程 TS 配置
├── resources/                  # 图标资源
│   ├── icon.ico
│   ├── icon.png
│   └── tray-icon.png
├── src/
│   ├── main/                   # Electron 主进程
│   │   ├── index.ts            # 应用入口、单实例锁
│   │   ├── window.ts           # BrowserWindow 管理
│   │   ├── tray.ts             # 系统托盘
│   │   ├── ipc-handlers.ts     # IPC 通信处理
│   │   ├── api-poller.ts       # 定时轮询器
│   │   ├── notification.ts     # 原生通知
│   │   └── store.ts            # 本地持久化存储
│   ├── preload/
│   │   └── index.ts            # contextBridge 桥接
│   ├── renderer/               # React 前端
│   │   ├── components/
│   │   │   ├── dashboard/      # 仪表盘组件
│   │   │   ├── history/        # 历史记录组件
│   │   │   ├── layout/         # 布局组件 (TitleBar, Sidebar)
│   │   │   ├── settings/       # 设置页面组件
│   │   │   └── shared/         # 通用组件
│   │   ├── hooks/              # 自定义 Hooks
│   │   └── lib/                # 工具函数
│   └── shared/                 # 主进程/渲染进程共享
│       ├── types.ts            # TypeScript 类型定义
│       ├── ipc-channels.ts     # IPC 通道名常量
│       └── pricing.ts          # 模型定价表
```

## License

[MIT](LICENSE)
