# Driver IDE

设备驱动程序开发集成开发环境(React版的VSCode)


![界面截图](screenshoot.jpg)

## 项目简介

Driver IDE 是一个专为设备驱动开发者设计的桌面应用程序，提供代码编辑、项目管理和调试等功能。

## 技术栈

- **Electron 33** - 跨平台桌面应用框架
- **React 18** - UI 框架
- **TypeScript 5.7** - 开发语言
- **Vite 6** - 构建工具
- **Fluent UI** - Microsoft UI 组件库
- **TailwindCSS v4.1** - CSS 框架（最新版本）
- **Monaco Editor** - 代码编辑器

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

**推荐方式（Windows）：**

使用 PowerShell 或 CMD:
```powershell
# PowerShell
.\start-dev.ps1

# 或 CMD
start-dev.bat
```

**标准方式：**
```bash
npm run dev
```

> ⚠️ **注意**：如果在 Git Bash/MSYS 环境中遇到 Electron 无法启动的问题，请使用 Windows Terminal (PowerShell) 或 CMD 运行项目。

### 构建项目

```bash
npm run build
```

### 打包应用

```bash
npm run package
```

## 项目结构

```
driver/
├── src/
│   ├── main/              # Electron 主进程
│   │   ├── index.ts       # 主进程入口
│   │   ├── window.ts      # 窗口管理
│   │   └── ipc/           # IPC 处理器
│   ├── renderer/          # React 渲染进程
│   │   ├── App.tsx        # 应用根组件
│   │   ├── components/    # UI 组件
│   │   ├── pages/         # 页面组件
│   │   ├── contexts/      # React Context
│   │   ├── hooks/         # 自定义 Hooks
│   │   └── styles/        # 全局样式
│   ├── preload/           # Preload 脚本
│   │   └── index.ts       # 暴露安全 API
│   └── shared/            # 共享代码
│       ├── types/         # TypeScript 类型定义
│       └── constants/     # 常量定义
├── tests/                 # 测试文件
│   ├── unit/              # 单元测试
│   └── e2e/               # E2E 测试
└── public/                # 静态资源
```

## 可用脚本

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run package` - 打包为可安装程序
- `npm run lint` - 运行 ESLint 检查
- `npm run lint:fix` - 自动修复 ESLint 问题
- `npm run type-check` - TypeScript 类型检查
- `npm run test` - 运行所有测试
- `npm run test:unit` - 运行单元测试
- `npm run test:e2e` - 运行 E2E 测试
- `npm run test:coverage` - 生成测试覆盖率报告

## ⚡ TailwindCSS v4

本项目使用 **TailwindCSS v4.1**（最新版本），相比 v3 有以下主要变化：

- ✅ **性能提升**：构建速度提升 5-100 倍
- ✅ **简化配置**：使用 CSS `@import "tailwindcss"` 替代 v3 的 `@tailwind` 指令
- ✅ **新增功能**：`text-shadow-*` 和 `mask-*` 工具类
- ✅ **CSS 优先**：使用 `@theme` 指令在 CSS 中自定义主题

查看 [TAILWIND_V4_MIGRATION.md](TAILWIND_V4_MIGRATION.md) 了解详细的迁移指南和自定义主题方法。

## 配置系统

Driver IDE 使用 `electron-store` 实现配置持久化，应用配置存储在用户数据目录中。

### 配置文件位置

- **Windows**: `%APPDATA%\driver-ide\config.json`
- **macOS**: `~/Library/Application Support/driver-ide/config.json`
- **Linux**: `~/.config/driver-ide/config.json`

### 配置项说明

| 配置项                 | 类型                                | 默认值   | 说明                 |
| ---------------------- | ----------------------------------- | -------- | -------------------- |
| `theme`                | `'light' \| 'dark'`                 | `'dark'` | 应用主题             |
| `editor.fontSize`      | `number`                            | `14`     | 编辑器字体大小       |
| `editor.tabSize`       | `number`                            | `2`      | Tab 缩进空格数       |
| `editor.autoSave`      | `boolean`                           | `false`  | 是否启用自动保存     |
| `editor.autoSaveDelay` | `number`                            | `1000`   | 自动保存延迟（毫秒） |
| `editor.wordWrap`      | `'on' \| 'off' \| 'wordWrapColumn'` | `'on'`   | 自动换行模式         |
| `editor.minimap`       | `boolean`                           | `true`   | 是否显示代码小地图   |
| `window.width`         | `number`                            | `1200`   | 窗口宽度             |
| `window.height`        | `number`                            | `800`    | 窗口高度             |
| `window.isMaximized`   | `boolean`                           | `false`  | 窗口是否最大化       |
| `recentFiles`          | `string[]`                          | `[]`     | 最近打开的文件列表   |
| `recentFolders`        | `string[]`                          | `[]`     | 最近打开的文件夹列表 |

### 在代码中使用配置

```typescript
// 渲染进程中使用配置 API
const theme = await window.electron.config.get<'light' | 'dark'>('theme');
await window.electron.config.set('theme', 'light');

// 使用 React Hook
import { useConfig } from '@renderer/hooks/useConfig';

function MyComponent() {
  const [fontSize, setFontSize] = useConfig<number>('editor.fontSize');
  // ...
}
```

## 开发规范

### 代码风格

- 使用 ESLint 进行代码检查
- 遵循驼峰命名规范
  - 变量和函数：`camelCase`
  - 类和接口：`PascalCase`
  - 常量：`UPPER_SNAKE_CASE`

### Git 提交规范

遵循 AngularJS 提交消息规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

类型（type）：
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具链相关

## 故障排除

### Electron 无法启动 (Windows/MSYS)

**问题描述**：在 Git Bash 或 MSYS 环境中运行 `npm run dev` 时，Electron 报错 `Cannot read properties of undefined (reading 'whenReady')`。

**原因**：MSYS/Git Bash 环境与 Windows Electron 存在兼容性问题，导致 Electron API 无法正确加载。

**解决方案**：

1. **推荐**: 使用 Windows PowerShell 或 CMD
   ```powershell
   # PowerShell
   .\start-dev.ps1

   # 或 CMD
   start-dev.bat
   ```

2. 使用 VS Code 内置终端（通常为 PowerShell）

3. 使用 WSL2 (Windows Subsystem for Linux)

### 端口占用

如果遇到 `Port 6173 is already in use` 错误：

```bash
# Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 6173).OwningProcess | Stop-Process

# 或使用 taskkill
netstat -ano | findstr :6173
taskkill /F /PID <PID>
```

## 许可证

MIT
