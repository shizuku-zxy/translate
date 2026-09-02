# 快捷翻译 (Quick Translator)

基于 Electron 的 Windows 桌面悬浮翻译工具:支持文本翻译与截图 OCR 翻译,中英混排离线识别,系统托盘常驻。

本项目是 [shizuku-zxy/translate](https://github.com/shizuku-zxy/translate) 仓库的 v1.1.0 修复增强版,主要修复了原版无法正常退出、窗口隐藏后无法找回、首次运行启动脚本失败、OCR 打包后不可用等问题,修改明细见 [docs/修复说明.md](docs/修复说明.md)。

## 功能

- 文本翻译:输入或粘贴文本,一键翻译为中文(Ctrl+Enter 快捷翻译)
- 截图翻译:框选屏幕任意区域 → 本地 OCR 识别(中英混排)→ 结果可编辑修正 → 翻译为中文
- 悬浮窗:无边框深色主题、可拖拽;关闭后隐藏到系统托盘,托盘菜单可找回窗口或退出
- 单实例保护:重复启动不会堆积进程,自动唤起已有窗口
- 离线 OCR:Tesseract.js chi_sim + eng 双语言模型随应用内置,识别过程不联网
- 便携版:单文件 EXE 分发,Win10/11 x64 免安装、免 Node 环境

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Electron 32 + electron-vite 3 |
| UI | React 19 + TypeScript + Zustand |
| 翻译 | MyMemory 免费 API(无需注册、无需 Key) |
| OCR | Tesseract.js 7(离线,chi_sim + eng) |
| 打包 | electron-builder(Windows portable) |

## 使用

### 普通用户

直接双击 `dist/快捷翻译 1.1.0.exe`(Win10/11 x64)。窗口的 × 按钮只隐藏窗口,退出请用系统托盘菜单。

### 开发运行

双击 `启动.bat`(首次运行会自动安装依赖并构建);或手动执行:

```bash
npm install     # 安装依赖(含 Electron 二进制)
npm run build   # electron-vite 构建
npm run dev     # 开发模式(HMR)
npm run package # 打包 dist/ 便携 EXE
```

## 项目结构

```
├── src/
│   ├── main/          # Electron 主进程
│   │   ├── index.ts       # 入口 + IPC + 单实例锁
│   │   ├── window.ts      # 悬浮窗管理(隐藏/找回/退出标志)
│   │   ├── tray.ts        # 系统托盘(显示主窗口/退出)
│   │   ├── translate.ts   # 翻译 API(超时/限额/友好错误)
│   │   ├── ocr.ts         # OCR(chi_sim+eng 离线识别)
│   │   └── screenshot.ts  # 屏幕截图 + 选区 UI
│   ├── preload/       # contextBridge 安全桥接
│   └── renderer/      # React 前端(App/store/styles)
├── tessdata/          # OCR 语言包(随应用分发)
├── resources/         # 应用图标
├── docs/              # 文档(修复说明等)
├── electron-builder.yml   # 打包配置(asarUnpack 保证离线 OCR)
├── electron-vite.config.ts
└── 启动.bat
```

## 已知限制

1. 翻译使用 MyMemory 免费接口:匿名每日额度约 1000~5000 字,单次请求不超过 500 字节(超长已做前置提示),高峰期可能超时(已加 15 秒超时与中文错误提示)。如需稳定与更高翻译质量,可自行扩展 `src/main/translate.ts`(已收敛为单一函数)接入 DeepL、火山、百度等引擎。
2. `langpair` 固定为 `en|zh-CN`,MyMemory 不做源语言自动检测,非英文输入请勿直接使用(代码已给出提示)。
3. 多显示器场景当前只支持主屏选区截图。
4. Electron 32 已停止官方支持(2025-04),如有安全更新需求可升级至受支持版本后重新打包。
5. `npm audit` 提示的高危项均来自开发期工具链(vite dev server / electron-builder 传递依赖),不随 EXE 分发。

## 许可证

MIT,见 [LICENSE](LICENSE)。
