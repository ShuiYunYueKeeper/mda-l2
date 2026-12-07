# MDA — Markdown 工作台

**Markdown 编辑器 × 批注工具 × 导出 × MCP，一个本地应用搞定。**
打开、预览、直接改、划词批注、导出 Word / PDF / 公众号，或者把文件交给 AI Agent 处理。

[English](README.en.md) · [下载安装包](https://github.com/ShuiYunYueKeeper/mda-l2/releases/latest) · [在线介绍](https://shuiyunyuekeeper.github.io/mda-l2/) · [快速开始](#快速开始) · [常见问题](#常见问题)

![release](https://img.shields.io/github/v/release/ShuiYunYueKeeper/mda-l2?style=flat-square&label=release&color=2ea44f)
![license](https://img.shields.io/github/license/ShuiYunYueKeeper/mda-l2?style=flat-square)
![platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-4c8bf5?style=flat-square)
![MCP](https://img.shields.io/badge/MCP-stdio-8a63d2?style=flat-square)
![free](https://img.shields.io/badge/price-free%20%C2%B7%20no%20account-2ea44f?style=flat-square)

生成式 AI 普及后，Markdown 已成为人机协作的「通用中介语言」。办公套件往往把 `.md` 转成私有格式，专业编辑器又偏重；用户真正需要的是：**能打开、能看懂、能改几句、能批注、能导出，并能交给 Agent**。

**MDA** 是本地优先的 Markdown **工作台**（预览 · 编辑 · 批注 · 文件管理），用标准注释在 `.md` 中嵌入结构化批注（渲染不可见、可进 git），并提供 **CLI**（`mda-cli`）、**GUI**（`mda`）、**MCP**（`mda-mcp`）三种一致入口，共享 `@mda/core`。

![MDA 预览编辑界面：文件列表、大纲、Markdown 预览与批注面板](docs/screenshots/v3/01-preview-edit.png)

> **当前版本 [`v3.1.0`](https://github.com/ShuiYunYueKeeper/mda-l2/releases/tag/v3.1.0)**（2026）— 完全免费版  
> 历史：CM6 预览编辑基础能力 [`v3.0.0`](docs/RELEASE-3.0.0.md)（2026-09-24）· [`v2.0.0-alpha`](docs/RELEASE-2.0.0-alpha.md)（2026-07-15）

> **完全免费**：本版本不含任何 AI 功能与 Pro（许可证）入口——菜单、工具栏、块手柄菜单、右键菜单与设置面板都不会出现相关项，也不需要联网或激活。所有能力（打开/预览/编辑/批注/导出/MCP）都直接可用。发行开关见 `src/gui/edition.js`（`ai: false` / `pro: false`）。

## 为什么是 MDA

- **批注属于文件本身**：一条 `[comment]: <> (@anno {JSON})` 就是一段标准 Markdown 注释。GitHub、Typora、Obsidian 渲染时都看不见它，但 `git diff` 看得见——意见跟着文件走，换工具不丢。
- **预览里直接改，保存的仍是干净源码**：在渲染结果上点进去就能输入，`**`、`~~`、`` ` `` 等定界符自动隐藏；表格、代码块、Mermaid 源码也能就地编辑，落盘仍是原始 Markdown。
- **交付链路完整**：HTML / PDF / Word 单文件导出，微信公众号富文本一键复制；本地图片、KaTeX 公式、Mermaid 流程图都会内嵌，不依赖网络。
- **Agent 能接手**：内置 stdio MCP Server，六个工具覆盖「扫描 / 添加 / 编辑 / 删除批注、读文件、导出审阅 prompt」，Claude Desktop、Cursor 等客户端可直接调用。

## 快速开始

**桌面端（推荐）**：到 [Releases](https://github.com/ShuiYunYueKeeper/mda-l2/releases/latest) 下载。当前提供 Windows x64 的 `MDA-3.1.0-win-x64.exe`（NSIS 安装包）、`MDA-3.1.0-portable-win-x64.exe`（便携版）与 `*-win-x64.zip`（解压即用）；macOS / Linux 请从源码运行或自行构建，electron-builder 配置已在仓库内。

**从源码运行**（Node.js ≥ 18）：

```bash
npm install
npm run build
npm run gui                 # 打开 GUI
npm run gui -- samples/demo.md
npm run cli -- scan samples/demo.md --format json
```

**给 Agent 用**：构建后把 `dist/mcp/server.js` 配进 MCP 客户端即可，详见 [MCP Server](#mcp-serverai-工作流)。

**谁适合用**：审阅 AI 生成的方案与代码说明；给同事的 `.md` 留具体到段落的意见；把 Markdown 交付成 Word / PDF / 公众号文章；让 Agent 批量读取与修改批注。

## 目录结构


```
mda-l2/
├── src/
│   ├── core/                  # 共享核心库 @mda/core
│   │   ├── model.ts           # 类型定义 (Annotation, Paragraph, ScanResult)
│   │   ├── parser.ts          # 批注解析器 (状态机段落归属算法)
│   │   ├── writer.ts          # 批注写入器 (原子写入 + 空行压缩 + 源文件保护)
│   │   ├── renderer.ts        # Markdown 渲染器 (CommonMark 0.31 + GFM 表格)
│   │   └── index.ts           # barrel export
│   ├── config/
│   │   └── annotation-schema.json # 可配置规则（枚举/正则/级别配色/严重度）
│   ├── cli/
│   │   ├── main.ts            # CLI 入口 (commander)
│   │   └── commands/          # 子命令实现
│   │       ├── scan.ts        # 扫描批注
│   │       ├── add.ts         # 添加批注
│   │       ├── edit.ts        # 编辑批注
│   │       └── remove.ts      # 删除批注
│   ├── gui/
│   │   ├── main.js            # Electron 主进程
│   │   ├── main/
│   │   │   ├── file-ops.js    # 工作区内复制/移动/重名处理
│   │   │   ├── workspace-prefs.js # 工作区 / 会话 / 窗口几何偏好
│   │   │   └── i18n.js        # 主进程文案（菜单/对话框）
│   │   ├── preload.js         # contextBridge，复用 @mda/core（解析/渲染/读写）
│   │   └── renderer/
│   │       ├── index.html     # HTML shell
│   │       ├── i18n.js        # 渲染层文案
│   │       ├── app.js         # 渲染进程 (纯 JS)
│   │       └── file-sidebar.js # 工作区文件树
│   └── scripts/
│       └── copy-gui.js        # GUI 文件复制脚本
├── tests/
│   ├── core/
│   │   ├── parser.test.ts     # parser 25 边界用例 (E1-E25)
│   │   ├── writer.test.ts     # writer 原子写入 + 空行压缩 + 源文件保护
│   │   └── renderer.test.ts   # 批注不可见性验证 + CommonMark 语法覆盖
│   └── cli/                   # CLI 集成测试
├── docs/
│   ├── README.md              # 文档总索引
│   ├── P0-requirements.md     # 需求分析
│   ├── P1-architecture.md     # 架构设计
│   ├── P2-detailed-design.md  # 详细设计
│   ├── P3-implementation-plan.md # 实现步骤
│   ├── prompts/               # AI 协作记录（含 prompt-18 设置/清空批注迭代）
│   ├── packaging-windows.md   # Windows 打包、签名、语言、更新
│   ├── screenshots/           # GUI 截图 + 录屏
│   ├── few-shot-examples.md   # Few-shot 正反例（易错点 ✅/❌ 对照）
│   └── templates/             # 阶段模板
├── samples/                   # 演示与验收样本（CLI/GUI 体验、人工验收、录屏演示）
├── quality.md                 # 质量保障说明（测试/覆盖率/审核点/Review）
├── AGENTS.md                  # AI 协作指南（架构/接口/规范/禁止事项/隐性规范）
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 技术栈

| 组件 | 技术 | 版本要求 |
| --- | --- | --- |
| 运行时 | Node.js | ≥ 18 |
| 包管理器 | npm | ≥ 9 |
| 语言 | TypeScript | ^5.5 |
| CLI 框架 | commander | ^12.1 |
| Markdown 渲染 | markdown-it (CommonMark 0.31 preset + GFM 表格) | ^14.1 |
| 代码高亮 | highlight.js（仅 GUI 预览） | ^11.9 |
| 流程图 | mermaid（仅 GUI 预览，离线打包） | ^11 |
| GUI 框架 | Electron | ^31.1 |
| 测试 | Jest + ts-jest | ^29.7 |
| 覆盖率 | Jest 内置 (lcov + text) | — |

## 运行指引

### 1. 安装依赖

```bash
npm install
```

### 2. 构建

```bash
npm run build
```

### 3. 启动

**CLI 模式：**

```bash
# 扫描批注（表格输出）
npm run cli -- scan samples/demo.md

# 扫描批注（JSON 输出）
npm run cli -- scan samples/demo.md --format json

# 添加批注
npm run cli -- add samples/demo.md 12 "这里是批注内容" --tags bug --level major

# 编辑批注
npm run cli -- edit samples/demo.md <批注ID> --status resolved

# 删除批注
npm run cli -- remove samples/demo.md <批注ID>
```

**GUI 模式：**

```bash
# 打开空窗口
npm run gui


# 直接打开指定文件
npm run gui -- samples/demo.md
```

## 打包与分发

将 **GUI** 打成安装包分发给他人（无需对方安装 Node.js）。项目使用 [electron-builder](https://www.electron-builder.io/)，产物输出到 `release/` 目录。

### 环境要求

- 已执行 `npm install`
- **Windows `.exe`**：在 Windows 上运行 `npm run dist:win`
- **macOS `.dmg`**：须在 **macOS** 上运行 `npm run dist:mac`（或使用 macOS CI）
- **Linux `.AppImage` / `.deb`**：在 Linux 上运行 `npm run dist:linux`

### 打包命令

```bash
npm run build          # 先编译（打包脚本会自动执行，也可手动预检）

npm run dist:win       # Windows：NSIS 安装包 + portable 便携版 + zip 绿色版
npm run dist:mac       # macOS：.dmg + .zip
npm run dist:linux     # Linux：AppImage + deb
npm run dist           # 当前平台默认目标
```

| 平台 | 典型产物（`release/` 下） |
| --- | --- |
| Windows | `MDA-1.0.0-win-x64.exe`（NSIS 安装程序，**推荐**）、`MDA-1.0.0-win-x64.zip`（解压后运行，**推荐**）、`MDA-1.0.0-portable-win-x64.exe`（单文件便携版） |
| macOS | `MDA-1.0.0-mac-x64.dmg`、`MDA-1.0.0-mac-arm64.dmg` 等 |
| Linux | `MDA-1.0.0-linux-x86_64.AppImage`、`mda_1.0.0_amd64.deb` |

安装后可通过开始菜单 / 应用程序启动；支持关联 `.md` / `.markdown` 文件。命令行传入文件路径亦可直接打开，例如：

```bash
# Windows（安装后示例路径因安装位置而异）
"C:\Program Files\MDA\MDA.exe" D:\docs\readme.md
```

### 仅 CLI（开发者 / 脚本集成）

打包安装包**仅含 GUI**。若对方需要 `mda-cli` 命令行：

```bash
npm install -g .    # 全局安装后使用 mda-cli / mda-mcp
# 或源码方式：npm run build && npm run cli -- scan <file>
```

## MCP Server（AI 工作流）

MDA 提供 **stdio MCP** 服务，六 tools 与 CLI 语义一致。工作区根目录由环境变量 `MDA_WORKSPACE` 或启动参数 `--workspace` 指定；写操作路径必须在其下。

### 本地启动

```bash
npm run build
MDA_WORKSPACE=/path/to/project npm run mcp
# 或
node dist/mcp/server.js --workspace D:\my-docs
```

### Cursor 配置示例

在 Cursor **Settings → MCP** 或项目 `.cursor/mcp.json` 中添加：

```json
{
  "mcpServers": {
    "mda": {
      "command": "node",
      "args": [
        "D:/mda-l2/dist/mcp/server.js",
        "--workspace",
        "D:/my-docs"
      ]
    }
  }
}
```

全局安装后可将 `command` 改为 `mda-mcp`（`npm install -g .`）。

| Tool | 说明 |
| --- | --- |
| `mda_scan` | 扫描批注，JSON 同 `mda-cli scan --format json` |
| `mda_add` | 添加批注（支持 `anchor`） |
| `mda_edit` | 编辑批注 |
| `mda_remove` | 删除批注 |
| `mda_read_file` | 读文件 + `parseAnnotations` 结果 |
| `mda_export_review_prompt` | 多文件批注汇总为 AI 审阅 prompt |

### 导出、设置与自动更新

- **导出 HTML / PDF / Word**：GUI 菜单「文件 → 导出 HTML / PDF / Word」（复用公众号复制的内联样式与图片内嵌逻辑；Word 经 `html-to-docx`）
- **设置 / 自动保存**：菜单「视图 → 设置…」（`Ctrl+,`）配置自动保存（关闭 / 失焦 / 每 30 秒 / 每 60 秒，仅已落盘文件；未命名不自动另存）、记住上次会话、记住界面习惯（含窗口大小）
- **自动更新**：打包版「帮助 → 检查更新」（`electron-updater`）。须用 `electron-builder --publish` 上传安装包与 `latest.yml`；详情见 [`docs/packaging-windows.md`](docs/packaging-windows.md)（含代码签名、中英语言）。

### 签名与首次打开提示

- **Windows**：未签名时 SmartScreen 可能提示「未知发布者」，属正常现象；正式对外分发建议代码签名。
- **macOS**：未公证时首次打开需右键「打开」；正式分发需 Apple 开发者账号 + 公证。
- **Linux**：AppImage 需 `chmod +x` 后执行；deb 用 `sudo dpkg -i` 安装。

### Windows 分发说明（避免「找不到 ffmpeg.dll」）

Electron 应用启动时需要与 `MDA.exe` **同目录**下的多个运行时文件（`ffmpeg.dll`、`d3dcompiler_47.dll`、`libEGL.dll` 等共 6 个 DLL，以及 `locales/`、`resources/` 等）。**不能只拷贝 `MDA.exe` 一个文件**。

| 分发方式 | 用法 | 说明 |
| --- | --- | --- |
| NSIS 安装包 `MDA-*-win-x64.exe` | 双击安装 | **最稳妥**，推荐发给一般用户 |
| ZIP 绿色版 `MDA-*-win-x64.zip` | 解压整个文件夹 → 运行其中 `MDA.exe` | 无需安装；须保留解压后的**全部文件** |
| 便携版 `MDA-*-portable-win-x64.exe` | 双击该 exe（不要只拷内部的 `MDA.exe`） | 每次运行解压到临时目录；部分杀毒软件会误删 `ffmpeg.dll` |

若对方仍报 **「找不到 ffmpeg.dll」**：

1. 确认发的是**完整安装包 / zip / portable exe**，不是从 `win-unpacked` 里单独拎出的 `MDA.exe`。
2. 让对方将 MDA 加入杀毒/EDR **白名单**（`ffmpeg.dll` 常被误报）。
3. 改用 **NSIS 安装包** 或 **zip 绿色版** 再试。

打包结束会自动运行 `scripts/verify-release.js` 校验 `release/win-unpacked` 运行时文件是否齐全。

若打包报 **`EBUSY: resource busy or locked, unlink ... app.asar`**：说明上次构建产物仍被占用。请先**关闭所有 MDA 窗口**，关闭资源管理器中打开的 `release` 文件夹，再执行 `npm run dist:win`（脚本会自动 `pre-dist` 清理并重试）。仍失败时重启终端或暂时排除杀毒对 `release/` 的实时扫描。

## GUI 功能

- **预览编辑（默认模式）**：启动即在渲染结果上直接编辑，`**`、`~~`、`` ` `` 等定界符在预览中隐藏，磁盘保存的仍是原始 Markdown。行内样式由定界符「融合 / 拆分」规划器改写源码：相邻同类样式段合并为一对定界符，部分取消时拆成左右两段并经渲染探针确认残段仍能独立成立，避免出现裸露的 `****`。表格单元格、代码块、流程图源码均可就地编辑，与正文共用同一套规划器。工具栏「源码编辑」随时切回源码模式；如需长期回退，可在开发者工具执行 `localStorage.setItem('mda-cm6','0')`。
- **三栏布局**：工具栏「编辑」「批注」两个独立开关，中间预览常驻；两者可同时展开为 **源码 ｜ 预览 ｜ 批注** 三栏平铺。栏间可拖拽调宽，**双击手柄复位**默认宽度。
- **源码编辑**：编辑栏内直接修改 Markdown 源码（**语法高亮 + 行号**），右侧预览实时更新（防抖）；`Ctrl+S` 整篇原子写回并保留原换行风格。保存前若检出「疑似批注但格式不正确」的行会弹窗提示；存在未保存修改时禁用批注增删改，避免与磁盘写入冲突。
- **图片 / 流程图缩放**：点击预览中的图片或流程图进入缩放遮罩，支持滚轮缩放（0.3×–8×）、拖拽平移（边界受限不丢失）、双击复位、`Esc`/× 关闭；工具栏「复制」或 `Ctrl+C` — **图片**写入剪贴板图片，**流程图**复制 Mermaid 源码。
- **深色模式**：默认跟随系统，可手动切换（菜单「视图 → 切换深色模式」/ `Ctrl+Shift+D`）并记忆；代码高亮与流程图配色随主题联动。
- **图片加载**：相对/本地路径图片相对当前文件目录解析为绝对 `file://` 显示（png/jpg/gif/webp/svg 等），加载失败降级为占位文字。
- **流程图渲染**：` ```mermaid ` 代码块渲染为图形（flowchart/sequence/class/state 等），离线打包无需联网；解析失败降级为错误提示。
- **原生 HTML 块**：`<p align="center">`、徽章 `<img>`、`<details>` 折叠区等原生 HTML 在预览中渲染为卡片（README 式居中头部不再显示为源码）；HTML 经白名单清洗后输出，脚本/事件属性/危险协议一律剔除。卡片顶栏可切源码态就地编辑，块内链接点击交系统浏览器；插入菜单「HTML 块」可直接新建，块手柄「复制为图片」导出完整卡片（超视口长卡自动分路径保证排版，卡内图片会内联成位图，展开的 `<details>` 也能一并导出）。
- **批注管理**：增 / 删 / 改 / 筛选（按状态、级别、标签），写操作复用 core writer（原子写入 + 源文件保护）；支持**选区级批注**（预览/源码拖选 + 右键，含代码块/表格内映射）；批注栏状态筛选**默认仅 open**；支持**一键清空当前文件全部批注**（确认后执行，dirty 时禁用）。
- **段落 ↔ 批注双向定位**：含批注段落显示级别色条，点击段落定位批注、点击批注滚动到段落；选区批注点击面板项可定位到高亮选区。
- **拖拽打开**：将 `.md` / `.markdown` / `.txt` / `.mdc` 拖入窗口即可打开；`.html` / `.htm` 拖入以只读方式渲染（禁用脚本，保留内嵌样式）。文件菜单提供「打开文件所在目录」（`Ctrl+Shift+O`）。
- **代码块增强**：语法高亮 + 行号、右上角悬浮「复制」按钮、右键菜单与快捷键（`Ctrl+C` 拷贝选区 / `Ctrl+A` 全选）；复制内容不含行号。
- **复制预览（微信公众号）**：菜单或 `Ctrl+Shift+C`，将预览转为带内联样式的富文本（本地图、Mermaid 与 KaTeX 公式均内嵌为 PNG），可直接粘贴到公众号编辑器；公式通过离屏栅格化导出，复制过程不滚动、不改布局。
- **导出 HTML / PDF / Word**：菜单「文件 → 导出 HTML / PDF / Word」，单文件离线分发。
- **设置**：菜单「视图 → 设置…」（`Ctrl+,`）— **自动保存**（关闭 / 失焦 / 每 30 秒 / 每 60 秒，默认关闭，仅已落盘文件）、**记住上次会话**（文件列表 + 当前文件；关闭则下次进欢迎页）、**记住界面习惯**（窗口大小/位置 + 批注栏/编辑栏/大纲/侧栏展开态与分栏宽度）。打开设置时菜单不可点开。
- **自动更新**：打包版「帮助 → 检查更新」。
- **界面语言**：菜单「视图 → 界面语言」— 跟随系统 / 中文 / English；偏好写入用户目录，切换后立即刷新菜单与 UI。
- **工作区文件侧栏**：`Ctrl+Alt+O` 打开文件夹后展示 Markdown 树；侧栏可拖宽、双击右缘复位；标题栏 **✕** 清空文件列表（关闭工作区侧栏，**不删除**磁盘文件）；悬停显示**全路径**；↑↓ 切换文档；右键与快捷键支持复制文件名、复制/剪切/粘贴、重命名（`Ctrl+R`，仅改主文件名）、删除（`Delete`）、拖动移动（`Ctrl` 拖动为复制）；重名时弹窗选择覆盖/自动重命名/取消；`Ctrl+Z` 撤销最近一次文件操作；侧栏宽度、收起状态、目录展开等受「记住界面习惯」控制；上次工作区受「记住上次会话」控制。
- **文档大纲**：位于预览区**左侧**，可收起/展开（收起后左侧窄栏按钮）、可拖宽；hover 大纲区才显示与正文的分隔线；点击跳转；滚动预览或点击编辑/预览时同步高亮当前标题；正文栏宽恒定，收放大纲不重排跳动。
- **最近打开与启动**：菜单「最近文件」与欢迎页列表悬停/展示可辨全路径；可清空最近列表（不清当前文档）；「记住上次会话」关闭或最近列表为空时下次启动进入**起始页**，且不会因恢复工作区而自动打开树内第一个文件。
- **编辑区偏好**：用户手动收起编辑栏后，切换文档保持收起（受「记住界面习惯」控制）。
- **稳健渲染**：自动忽略文件起始 BOM；批注行渲染时清空（不可见性对含括号等任意内容成立，并容忍编辑中/被改坏的残缺批注行不泄漏）；围栏代码块内的批注样例按字面显示、不计入面板。

## 界面截图与演示

以下截图由 `tests/e2e/capture/docs-screenshots.spec.ts` 驱动真实 Electron 实例采集（当前默认：**预览编辑**）。改版后执行：

```bash
$env:MDA_CAPTURE='1'; npx playwright test tests/e2e/capture/docs-screenshots.spec.ts
```

完整清单见 [`docs/screenshots/README.md`](docs/screenshots/README.md)。

### 主界面与模式

| 预览编辑（文件列表｜大纲｜预览｜批注） | 源码模式（可见 `@anno` 批注行） |
| --- | --- |
| ![预览编辑](docs/screenshots/v3/01-preview-edit.png) | ![源码模式](docs/screenshots/v3/11-source-mode.png) |

| 批注面板与级别色条 | 选区批注（正文高亮 ↔ 面板） |
| --- | --- |
| ![批注面板](docs/screenshots/v3/02-anno-panel.png) | ![选区批注](docs/screenshots/v3/03-anno-selection.png) |

| 深色模式 | 深色 + 源码 |
| --- | --- |
| ![深色模式](docs/screenshots/v3/13-dark-mode.png) | ![深色源码](docs/screenshots/v3/25-dark-source.png) |

### 编辑与块

| 插入菜单（工具栏 / 空白行 `+` · `/`） | 表格就地编辑 |
| --- | --- |
| ![插入菜单](docs/screenshots/v3/05-insert-menu.png) | ![表格编辑](docs/screenshots/v3/08-table-edit.png) |

| 流程图块 | 代码块就地编辑 |
| --- | --- |
| ![流程图](docs/screenshots/v3/09-mermaid-code.png) | ![代码块](docs/screenshots/v3/21-code-edit.png) |

| 查找命中（含代码块内） | 大纲与当前标题 |
| --- | --- |
| ![查找](docs/screenshots/v3/06-find-highlight.png) | ![大纲](docs/screenshots/v3/10-outline.png) |

| KaTeX 公式 | 缩放遮罩（流程图 / 图片） |
| --- | --- |
| ![公式](docs/screenshots/v3/22-katex.png) | ![缩放](docs/screenshots/v3/26-zoom-overlay.png) |

### 批注、设置与起始页

| 添加 / 编辑批注对话框 | 清空全部批注确认 |
| --- | --- |
| ![批注对话框](docs/screenshots/v3/16-anno-dialog.png) | ![清空批注](docs/screenshots/v3/18-clear-annos-confirm.png) |

| 设置（自动保存 / 会话 / 界面习惯） | 帮助：功能与快捷键 |
| --- | --- |
| ![设置](docs/screenshots/v3/19-settings.png) | ![帮助](docs/screenshots/v3/20-help.png) |

| 工作区文件侧栏 | 欢迎页 |
| --- | --- |
| ![文件侧栏](docs/screenshots/v3/12-file-sidebar.png) | ![欢迎页](docs/screenshots/v3/27-welcome.png) |

| 工具栏特写 | 段落样式下拉 |
| --- | --- |
| ![工具栏](docs/screenshots/v3/14-toolbar-closeup.png) | ![段落样式](docs/screenshots/v3/15-paragraph-select.png) |

## 批注语法

批注通过 Markdown 标准注释语法嵌入，渲染后完全不可见：

```
[comment]: <> (@anno {"id":"<UUID>","content":"批注内容","tags":["tag1"],"level":"major","status":"open","created_at":"2026-06-26T00:00:00+08:00"})
被批注的正文段落。
```

批注字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | UUID string | 唯一标识 |
| content | string | 批注内容 |
| tags | string[] | 标签列表 |
| level | critical/major/minor/info | 严重级别 |
| status | open/resolved/wontfix | 状态 |
| created_at | ISO 8601 | 创建时间 |

## 验证方法

```bash
# 运行全部测试
npm test

# 运行覆盖率统计
npm run coverage
# 报告在 coverage/lcov-report/index.html
```

## 覆盖率统计

使用 Jest 内置 coverage 引擎，输出格式：

- **text** — 终端摘要
- **lcov** — `coverage/lcov.info`（可导入 IDE）
- **html** — `coverage/lcov-report/index.html`（浏览器查看）

当前覆盖率：**Statements 85.36% / Lines 88.81% / Functions 92.20%**（117 个测试用例全部通过，含 MCP handlers、core 单元测试、anchor/outline、GUI 辅助单测、配置一致性测试与 CLI 集成测试）。

## 规则配置

批注的**枚举值、识别正则、级别配色、级别文字色与严重度**统一外置到 [`src/config/annotation-schema.json`](src/config/annotation-schema.json)，
作为单一可配置真相；`@mda/core` 与 GUI 均从中派生（GUI 经 preload 暴露 `levelColors`/`levelInk`/`levelSeverity`）。
`levelColors` 只作色条等图形（保留高饱和），`levelInk` 是按浅色/深色主题分别取值、须满足 WCAG AA 4.5:1 的**标签文字色**。

扩展方式（示例）：

```jsonc
{
  "levels": ["critical", "major", "minor", "info"],      // 调整级别枚举
  "statuses": ["open", "resolved", "wontfix"],           // 调整状态枚举
  "levelColors": { "critical": "#e74c3c", "...": "..." }, // 调整级别色条
  "levelInk": {                                          // 调整级别标签文字色（按主题，须达标）
    "light": { "critical": "#b42318", "major": "#b54708", "minor": "#636b00", "info": "#57606a" },
    "dark":  { "critical": "#ff8a80", "major": "#fdb022", "minor": "#f7ce45", "info": "#9aa4b2" }
  },
  "annotationPattern": "^\\[comment\\]:\\s*<>\\s*\\(@anno\\s+(\\{.+?\\})\\)\\s*$",
  "fileExtensions": ["md", "markdown", "txt", "mdc"],   // GUI 打开/拖拽与 scan -r 识别的扩展名
  "htmlExtensions": ["html", "htm"]                     // GUI 只读渲染打开（不参与批注/编辑）
}
```

> 修改后执行 `npm run build`（配置会被复制到 `dist/config/`）。注意：`levels`/`statuses` 同时受
> `model.ts` 的 TS 字面联合类型约束，新增枚举值需同步该类型；新增级别还须补齐 `levelColors` 与
> `levelInk.light/dark`，否则 `tests/core/config.test.ts` 的对比度断言会失败。`fileExtensions` 由 core 暴露
> `MARKDOWN_FILE_EXTENSIONS` / `isMarkdownPath`，GUI preload 同步暴露给渲染层；`htmlExtensions`
> 对应 `HTML_FILE_EXTENSIONS` / `isHtmlPath`，GUI 另以 `isOpenablePath` 统一判定可打开文档。

## 质量与协作资产

- [`docs/README.md`](docs/README.md) — 文档总索引（阶段交付与协作资产）。
- [`quality.md`](quality.md) — 测试体系、覆盖率、数据校验、源文件安全、人工审核点、Code Review 痕迹。
- [`docs/few-shot-examples.md`](docs/few-shot-examples.md) — 易错点的 ✅ 正确 / ❌ 错误 成对示例（含 GUI：dirty/坏批注/编辑器对齐/缩放遮罩）。
- [`samples/`](samples/) — 演示与验收样本，可直接用 CLI/GUI 体验。

## 常见问题

**批注会破坏 Markdown 兼容性吗？**
不会。批注是 CommonMark 的 link reference definition（`[comment]: <> (...)`），渲染时不产生可见输出；不认识该写法的工具最多把它当成一行普通注释文本。批注行可以随时用 CLI 或 GUI 清除，正文逐字节不变。

**和 Typora、Obsidian、VS Code 有什么不同？**
它们分别是写作工具、笔记库、通用编辑器。MDA 不抢「长期写作」场景，而是处理「收到一个 `.md` 之后」的链路：看懂、改几句、留下结构化意见、导出成对方要的格式、再交给 Agent。批注与源文件同体、MCP 是一等入口，是两者最大的差别。

**支持哪些平台？**
Windows（NSIS 安装包 / 便携版 / zip）、macOS（dmg / zip）、Linux（AppImage / deb）。macOS 与 Linux 包需在对应平台构建，仓库已含 electron-builder 配置；Windows 安装包见 [Releases](https://github.com/ShuiYunYueKeeper/mda-l2/releases/latest)。

**真的免费吗？**
是。代码 MIT，v3.1.0 全部功能可用，无账号、无激活、无 AI 付费墙；也不含任何需要联网的隐藏能力。

**我的文档会被上传吗？**
不会。应用只读写你打开的本地文件，预览、导出、公众号复制都在本机完成；MCP Server 也只允许访问 `--workspace` 指定目录下的路径。

**在 GitHub 上能看见批注吗？**
GitHub 的文件视图渲染时看不到批注；在源码或 PR diff 里能看到 `@anno` JSON，正好适合评审留痕——意见和代码改动在同一个 diff 里。

**遇到问题或想提需求？**
请开 [Issue](https://github.com/ShuiYunYueKeeper/mda-l2/issues)；提交前可先跑 `npm test` 确认不是环境问题。

## 参与贡献

如果 MDA 帮你省下了在几个工具之间倒腾的时间，**点一个 ⭐ Star** 就是最实在的支持；也欢迎把项目分享给同样经常收到 `.md` 的人。

参与开发（含 AI 协作）前，请阅读 [`AGENTS.md`](AGENTS.md)，其中定义了架构分层、核心
接口、编码规范、**禁止事项**（如源文件保护、CLI stdout 纯净、GUI 禁用原生 alert/confirm 等）
与项目沉淀的隐性规范。
