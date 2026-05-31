# 快捷翻译 (Quick Translator)

一个基于 Electron 的 Windows 桌面悬浮翻译工具，支持**文本翻译**和**截图 OCR 翻译**。

## 功能

- **文本翻译**：粘贴或输入文本，一键翻译为中文
- **截图翻译**：框选屏幕任意区域 → 自动 OCR 识别文字 → 可编辑修正 → 翻译为中文
- **悬浮窗**：无边框深色主题，窗口可拖拽，关闭后隐藏到系统托盘
- **翻译引擎**：MyMemory 免费 API（无需注册、无需 API Key）

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Electron 32 + electron-vite 3 |
| UI | React 19 + TypeScript + Zustand |
| 翻译 | MyMemory API（免费 HTTP 调用） |
| OCR | Tesseract.js v7（离线识别，支持中英文） |
| 打包 | electron-builder |

## 项目结构

```
fanyi/
├── src/
│   ├── main/          # Electron 主进程
│   │   ├── index.ts       # 入口 + IPC 注册
│   │   ├── window.ts      # 悬浮窗管理
│   │   ├── translate.ts   # 翻译 API 调用
│   │   ├── ocr.ts         # OCR 文字识别
│   │   └── screenshot.ts  # 屏幕截图 + 选区 UI
│   ├── preload/       # contextBridge 安全桥接
│   └── renderer/      # React 前端
│       ├── App.tsx        # 主界面
│       ├── store.ts       # Zustand 状态管理
│       └── styles/        # CSS 样式
├── tessdata/          # OCR 语言数据包（中英文）
├── resources/         # 应用图标
├── electron-vite.config.ts  # 构建配置
├── electron-builder.yml     # 打包配置
└── 启动.bat           # 开发环境快速启动
```

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装与运行

```bash
# 1. 安装依赖
npm install

# 2. 开发模式（热更新）
npm run dev

# 3. 打包为 exe
npm run build
npm run package
```

打包产物在 `dist/` 目录：
- `dist/快捷翻译 1.0.0.exe` — 便携单文件（拷贝即用）
- `dist/win-unpacked/` — 解压版（启动更快，适合日常使用）

### 双击启动

Windows 用户可直接双击 `启动.bat` 运行（无需命令行）。

## 翻译 API 说明

本项目使用 [MyMemory](https://mymemory.translated.net/) 免费翻译 API：

- 无需注册，无需 API Key
- 支持 100+ 语言互译
- 免费额度：约 1000 字/天（匿名）

如需更高翻译质量，可替换为其他 API（Google Translate、DeepL 等），修改 `src/main/translate.ts` 即可。

## 许可证

MIT License
