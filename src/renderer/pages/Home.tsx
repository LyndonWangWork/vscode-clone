import { Button, Title1, Text } from '@fluentui/react-components';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

function HomePage() {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleOpenEditor = async () => {
    const filePath = await window.electron.file.open();
    if (filePath) {
      navigate('/editor', { state: { filePath } });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 p-8">
      <Title1>驱动程序开发 IDE</Title1>
      <Text>欢迎使用 Driver IDE - 专为设备驱动开发设计的集成开发环境</Text>

      <div className="flex gap-4 mt-8">
        <Button appearance="primary" size="large" onClick={handleOpenEditor}>
          打开文件
        </Button>
        <Button appearance="secondary" size="large" onClick={toggleTheme}>
          切换主题 ({isDarkMode ? '暗色' : '亮色'})
        </Button>
      </div>

      <div className="mt-12 text-center">
        <Text size={300}>快捷键</Text>
        <div className="mt-4 space-y-2">
          <Text>Ctrl+O - 打开文件</Text>
          <Text>Ctrl+S - 保存文件</Text>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
