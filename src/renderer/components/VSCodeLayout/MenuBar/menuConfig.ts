import { MenuConfig } from './index';

// 菜单配置接口 (已在 MenuBarItem 中定义)
// 这里创建菜单配置数据

export const createMenus = (callbacks: {
  onNewFile: () => void;
  onOpenFile: () => void;
  onOpenFolder: () => void;
  onSave: () => void;
  onSaveAs: () => void;
  onCloseFile: () => void;
  onExit: () => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onToggleActivityBar: () => void;
  onShowWelcome: () => void;
  onAbout: () => void;
}): MenuConfig[] => {
  return [
    // 文件菜单
    {
      label: '文件',
      items: [
        {
          label: '新建文件',
          shortcut: 'Ctrl+N',
          onClick: callbacks.onNewFile,
        },
        {
          label: '打开文件',
          shortcut: 'Ctrl+O',
          onClick: callbacks.onOpenFile,
        },
        {
          label: '打开文件夹',
          shortcut: 'Ctrl+K Ctrl+O',
          onClick: callbacks.onOpenFolder,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '保存',
          shortcut: 'Ctrl+S',
          onClick: callbacks.onSave,
        },
        {
          label: '另存为',
          shortcut: 'Ctrl+Shift+S',
          onClick: callbacks.onSaveAs,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '关闭',
          shortcut: 'Ctrl+W',
          onClick: callbacks.onCloseFile,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '退出',
          onClick: callbacks.onExit,
        },
      ],
    },
    // 编辑菜单 (占位符)
    {
      label: '编辑',
      items: [
        {
          label: '撤销',
          shortcut: 'Ctrl+Z',
          disabled: true,
        },
        {
          label: '重做',
          shortcut: 'Ctrl+Y',
          disabled: true,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '剪切',
          shortcut: 'Ctrl+X',
          disabled: true,
        },
        {
          label: '复制',
          shortcut: 'Ctrl+C',
          disabled: true,
        },
        {
          label: '粘贴',
          shortcut: 'Ctrl+V',
          disabled: true,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '查找',
          shortcut: 'Ctrl+F',
          disabled: true,
        },
        {
          label: '替换',
          shortcut: 'Ctrl+H',
          disabled: true,
        },
      ],
    },
    // 选择菜单 (占位符)
    {
      label: '选择',
      items: [
        {
          label: '全选',
          shortcut: 'Ctrl+A',
          disabled: true,
        },
        {
          label: '展开选择',
          shortcut: 'Shift+Alt+→',
          disabled: true,
        },
        {
          label: '收缩选择',
          shortcut: 'Shift+Alt+←',
          disabled: true,
        },
      ],
    },
    // 视图菜单
    {
      label: '视图',
      items: [
        {
          label: '切换侧边栏',
          shortcut: 'Ctrl+B',
          onClick: callbacks.onToggleSidebar,
        },
        {
          label: '切换面板',
          shortcut: 'Ctrl+J',
          onClick: callbacks.onTogglePanel,
        },
        {
          label: '切换活动栏',
          onClick: callbacks.onToggleActivityBar,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '外观',
          disabled: true,
        },
      ],
    },
    // 转到菜单 (占位符)
    {
      label: '转到',
      items: [
        {
          label: '跳转到文件',
          shortcut: 'Ctrl+P',
          disabled: true,
        },
        {
          label: '跳转到行',
          shortcut: 'Ctrl+G',
          disabled: true,
        },
        {
          label: '跳转到符号',
          shortcut: 'Ctrl+Shift+O',
          disabled: true,
        },
      ],
    },
    // 运行菜单 (占位符)
    {
      label: '运行',
      items: [
        {
          label: '启动调试',
          shortcut: 'F5',
          disabled: true,
        },
        {
          label: '停止调试',
          shortcut: 'Shift+F5',
          disabled: true,
        },
      ],
    },
    // 终端菜单 (占位符)
    {
      label: '终端',
      items: [
        {
          label: '新建终端',
          shortcut: 'Ctrl+Shift+`',
          disabled: true,
        },
        {
          label: '分割终端',
          shortcut: 'Ctrl+Shift+5',
          disabled: true,
        },
      ],
    },
    // 驱动菜单 (占位符)
    {
      label: '驱动',
      items: [
        {
          label: '新建驱动项目',
          disabled: true,
        },
        {
          label: '编译驱动',
          disabled: true,
        },
        {
          label: '部署驱动',
          disabled: true,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '驱动模板',
          disabled: true,
        },
      ],
    },
    // 帮助菜单
    {
      label: '帮助',
      items: [
        {
          label: '欢迎',
          onClick: callbacks.onShowWelcome,
        },
        {
          label: '文档',
          disabled: true,
        },
        {
          separator: true,
          label: ''
        },
        {
          label: '关于',
          onClick: callbacks.onAbout,
        },
      ],
    },
  ];
};
