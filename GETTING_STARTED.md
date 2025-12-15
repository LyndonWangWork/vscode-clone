# 快速开始指南

## 首次运行项目

### 1. 安装依赖

```bash
npm install
```

这将安装所有必需的依赖，包括：
- Electron
- React 和相关库
- TypeScript
- Vite
- Fluent UI
- Monaco Editor
- 测试框架等

### 2. 启动开发环境

```bash
npm run dev
```

这个命令会：
1. 启动 Vite 开发服务器（端口 6173）
2. 启动 Electron 应用
3. 自动打开 DevTools

### 3. 验证功能

应用启动后，您应该能看到：
- 主页，包含"打开文件"和"切换主题"按钮
- 点击"打开文件"可以选择并打开代码文件
- Monaco Editor 会显示文件内容，支持语法高亮

## 项目结构说明

### 主要目录

- `src/main/` - Electron 主进程代码
  - `index.ts` - 主进程入口
  - `window.ts` - 窗口管理
  - `ipc/` - IPC 通信处理器

- `src/renderer/` - React 渲染进程代码
  - `App.tsx` - 应用根组件
  - `pages/` - 页面组件
  - `components/` - 可复用组件
  - `contexts/` - React Context

- `src/preload/` - Preload 脚本，暴露安全的 Electron API

- `src/shared/` - 主进程和渲染进程共享的代码
  - `types/` - TypeScript 类型定义
  - `constants/` - 常量

## 开发工作流

### 代码修改

- 修改 `src/renderer/` 下的文件会触发热重载
- 修改 `src/main/` 或 `src/preload/` 需要重启应用

### 代码检查

```bash
# 运行 ESLint
npm run lint

# 自动修复问题
npm run lint:fix

# 类型检查
npm run type-check
```

### 运行测试

```bash
# 所有测试
npm run test

# 单元测试
npm run test:unit

# E2E 测试
npm run test:e2e

# 测试覆盖率
npm run test:coverage
```

### 构建和打包

```bash
# 构建项目
npm run build

# 打包为可执行文件
npm run package
```

打包后的文件将在 `release/` 目录下。

## 常见问题

### 1. 开发服务器启动失败

确保端口 6173 没有被占用。

### 2. Electron 无法启动

检查是否已正确安装 Electron：
```bash
npm install electron --save-dev
```

### 3. Monaco Editor 不显示

确保已安装 `@monaco-editor/react` 和 `monaco-editor`。

## 下一步

- 查看 [README.md](README.md) 了解更多项目信息
- 阅读 `openspec/project.md` 了解项目规范
- 开始开发您的第一个功能！
