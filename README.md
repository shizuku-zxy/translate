# 快捷翻译 (Quick Translator)

一个基于 **Electron** 的 Windows 桌面悬浮翻译工具:文本翻译 + 截图 OCR 翻译,中英混排离线识别,系统托盘常驻。

> 本项目是 [shizuku-zxy/translate](https://github.com/shizuku-zxy/translate) 的 **v1.1.0 修复增强版**:修复了原版"无托盘、窗口关闭后无法找回/退出、首次运行启动脚本必失败、OCR 打包后不可用"等关键问题,详见 [docs/修复说明.md](docs/修复说明.md)。

## ✨ 功能

- **文本翻译**:输入/粘贴文本,一键翻译为中文(Ctrl+Enter 快捷翻译)
- **截图翻译**:框选屏幕任意区域 → 本地 OCR 识别(中英混排)→ 结果可编辑修正 → 翻译为中文
- **悬浮窗**:无边框深色主题、可拖拽;关闭后隐藏到**系统托盘**,托盘菜单可随时找回窗口或退出
- **单实例保护**:重复启动不会堆积进程,自动唤起已有窗口
- **离线 OCR**:Tesseract.js `chi_sim + eng` 双语言模型随应用内置,识别过程不联网
- **便携版**:`dist/快捷翻译 1.1.0.exe` 单文件分发,Win10/11 x64 免安装、免 Node 环境

## 📷 界面预览

| 文本翻译 | 截图翻译 |
|---|---|
| 无边框深色悬浮窗,右上角常驻 | 框选选区 → OCR → 编辑 → 翻译 |

(验证截图见本机 `docs/e2e-evidence/`,未随仓库分发)

## 🧱 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Electron 32 + electron-vite 3 |
| UI | React 19 + TypeScript + Zustand |
| 翻译 | MyMemory 免费 API(无需注册/Key) |
| OCR | Tesseract.js 7(离线,chi_sim + eng) |
| 打包 | electron-builder(Windows portable) |

## 🚀 使用

### 普通用户(免环境)

直接双击 `dist/快捷翻译 1.1.0.exe`(Win10/11 x64)。✕ 只隐藏窗口,退出请用托盘菜单「退出」。

### 开发 / 离线运行

```bat
双击 启动.bat   :: 自动安装依赖(首次)→ 自动构建(首次)→ 启动
```

或手动:

```bash
npm install     # 安装依赖(含 Electron 二进制)
npm run build   # electron-vite 构建
npm run dev     # 开发模式(HMR)
npm run package # 打出 dist/ 便携 EXE
```

## 📁 项目结构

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
├── tessdata/          # OCR 语言包(中英文,随包分发)
├── resources/         # 应用图标
├── docs/              # 修复说明等文档
├── electron-builder.yml   # 打包配置(asarUnpack 保证离线 OCR)
├── electron-vite.config.ts
└── 启动.bat
```

## ⚠️ 已知限制

1. **翻译引擎为 MyMemory 免费接口**:每日匿名额度约 1000~5000 字、单次 ≤500 字节(超长已做前置提示);高峰期可能超时(已做 15s 超时与中文错误提示)。如需稳定/高质,可自行扩展 `src/main/translate.ts`(已收敛为单一函数)接入 DeepL / 火山 / 百度等引擎。
2. `langpair` 固定 `en|zh-CN`:MyMemory 不做源语言自动检测,**非英文输入请勿直接翻译**(代码已给出提示)。
3. 多显示器场景当前只支持主屏选区截图。
4. Electron 32 已停止官方支持(2025-04);如需安全更新建议升级 ≥33 后重新打包(运行期不影响)。
5. `npm audit` 提示的高危项均来自开发期工具链(vite dev server / electron-builder 传递依赖),不随 EXE 分发。

## 🔭 同类项目对比

桌面翻译 + OCR 赛道的主流开源项目与本项目的差异:

| 项目 | 平台/定位 | 翻译引擎 | OCR | 划词/剪贴板 | 截图翻译 | 全局热键 | 托盘 | 插件 | 许可证 |
|---|---|---|---|---|---|---|---|---|---|
| **本仓库 fanyi(v1.1.0)** | Windows 悬浮窗(Electron) | MyMemory 单引擎(免费) | Tesseract.js 本地离线(chi_sim+eng) | ✘(粘贴式) | ✔(选区→OCR→翻译一体) | ✘ | ✔ | ✘ | MIT |
| [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop) | 跨平台划词翻译+OCR(约 12.8k★) | 数十种,插件化 | 插件式(本地/在线可配) | ✔ | ✔ | ✔ | ✔ | ✔ | GPL-3.0 |
| [CopyTranslator/CopyTranslator](https://github.com/CopyTranslator/CopyTranslator) | 跨平台"复制即译"阅读助手 | 多后端+词典 | ✘(无截图 OCR) | ✔(核心卖点) | ✘ | ✔ | ✔(旧版) | ✘ | GPL-2.0 |
| [STranslate/STranslate](https://github.com/STranslate/STranslate) | Windows(WPF,.NET)"即用即走" | 多引擎(含 AI:OpenAI/Gemini/DeepL 等) | ✔(截图 OCR 可配本地) | ✔ | ✔ | ✔ | ✔ | ✘(内置多源) | MIT |
| [tisfeng/Easydict](https://github.com/tisfeng/Easydict) | macOS 原生翻译查词 | 多引擎+词典 | ✔(系统 Vision 本地) | ✔ | ✔ | ✔ | ✔(菜单栏) | ✘ | GPL-3.0 |

### 我们的差异定位与借鉴结论

**差异化优势**
- **真正离线**:OCR 语言包与应用一体分发(tesseract worker/core/tessdata 全部本地,实测打包版断网可用),同类多以在线 OCR 为主或需自行配本地模型。
- **极简轻量**:单文件 78MB 便携 EXE、无账号无 Key、打开即用;单机自用场景零配置。
- **分发友好**:Windows 便携版免安装,适合局域网/离线环境。

**差距与值得借鉴(按优先级)**
1. **翻译引擎单一且是免费限额服务** → 借鉴 STranslate/pot:做成多引擎配置(免费层如 Google/DeepL 备选 + 可填 Key 的 OpenAI/DeepL),这是用户价值提升最大的一项。
2. **无划词/剪贴板翻译、无全局热键** → 借鉴 CopyTranslator(复制即译)与 pot(划词+热键):补 `Ctrl+Shift+S` 截图翻译 / `Ctrl+Shift+T` 呼出,配合托盘已可构成"常驻工作流"。
3. **插件化与跨平台**暂不建议跟进(复杂度高),可作为 v2 方向;更优先的是把 OCR 选区界面与多显示器(DPI)做扎实。

## ⚖️ 许可证

[MIT](LICENSE) © shizuku_zxy
