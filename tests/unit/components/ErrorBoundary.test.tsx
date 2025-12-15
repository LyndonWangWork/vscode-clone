import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../../../src/renderer/components/common/ErrorBoundary';
import { AppError, ErrorCode } from '../../../src/shared/types/errors';

// 测试用的会抛出错误的组件
function ThrowError({ message = 'Test error' }: { message?: string }): JSX.Element {
  throw new Error(message);
}

// 测试用的正常组件
function NormalComponent(): JSX.Element {
  return <div data-testid="normal">正常内容</div>;
}

describe('ErrorBoundary', () => {
  describe('正常渲染', () => {
    it('应该正常渲染子组件', () => {
      render(
        <ErrorBoundary>
          <NormalComponent />
        </ErrorBoundary>
      );

      expect(screen.getByTestId('normal')).toBeInTheDocument();
      expect(screen.getByText('正常内容')).toBeInTheDocument();
    });
  });

  describe('错误捕获', () => {
    it('应该捕获子组件错误并显示默认回退 UI', () => {
      render(
        <ErrorBoundary>
          <ThrowError message="测试错误消息" />
        </ErrorBoundary>
      );

      expect(screen.getByText('出错了')).toBeInTheDocument();
      expect(screen.getByText('测试错误消息')).toBeInTheDocument();
      expect(screen.getByText('重试')).toBeInTheDocument();
    });

    it('应该显示错误代码', () => {
      render(
        <ErrorBoundary>
          <ThrowError />
        </ErrorBoundary>
      );

      // 普通 Error 应该显示 UNKNOWN 错误代码
      expect(screen.getByText(/错误代码:/)).toBeInTheDocument();
    });

    it('应该调用 onError 回调', () => {
      const onError = jest.fn();

      render(
        <ErrorBoundary onError={onError}>
          <ThrowError message="测试错误" />
        </ErrorBoundary>
      );

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({ message: '测试错误' }),
        expect.objectContaining({ componentStack: expect.any(String) })
      );
    });
  });

  describe('自定义回退 UI', () => {
    it('应该支持 ReactNode 类型的 fallback', () => {
      render(
        <ErrorBoundary fallback={<div data-testid="custom-fallback">自定义错误页面</div>}>
          <ThrowError />
        </ErrorBoundary>
      );

      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
      expect(screen.getByText('自定义错误页面')).toBeInTheDocument();
    });

    it('应该支持函数类型的 fallback', () => {
      const fallbackFn = jest.fn((error: Error, resetError: () => void) => (
        <div>
          <span data-testid="error-message">{error.message}</span>
          <button onClick={resetError}>重置</button>
        </div>
      ));

      render(
        <ErrorBoundary fallback={fallbackFn}>
          <ThrowError message="函数回退错误" />
        </ErrorBoundary>
      );

      expect(fallbackFn).toHaveBeenCalledWith(
        expect.objectContaining({ message: '函数回退错误' }),
        expect.any(Function)
      );
      expect(screen.getByTestId('error-message')).toHaveTextContent('函数回退错误');
    });
  });

  describe('错误重置', () => {
    it('点击重试按钮应该重置错误状态', () => {
      let shouldThrow = true;

      function ConditionalError(): JSX.Element {
        if (shouldThrow) {
          throw new Error('条件错误');
        }
        return <div data-testid="recovered">已恢复</div>;
      }

      render(
        <ErrorBoundary>
          <ConditionalError />
        </ErrorBoundary>
      );

      // 初始状态应该显示错误
      expect(screen.getByText('出错了')).toBeInTheDocument();

      // 修改状态，让组件不再抛出错误
      shouldThrow = false;

      // 点击重试按钮
      fireEvent.click(screen.getByText('重试'));

      // 应该显示恢复后的内容
      expect(screen.getByTestId('recovered')).toBeInTheDocument();
    });
  });

  describe('AppError 处理', () => {
    it('应该正确显示 AppError 的错误代码', () => {
      function ThrowAppError(): JSX.Element {
        throw new AppError(ErrorCode.FILE_NOT_FOUND, '文件不存在');
      }

      render(
        <ErrorBoundary>
          <ThrowAppError />
        </ErrorBoundary>
      );

      expect(screen.getByText(`错误代码: ${ErrorCode.FILE_NOT_FOUND}`)).toBeInTheDocument();
      expect(screen.getByText('文件不存在')).toBeInTheDocument();
    });
  });
});
