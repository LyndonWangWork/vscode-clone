import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorCode, isAppError } from '../../../shared/types/errors';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, resetError: () => void) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  resetError = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      const { fallback } = this.props;

      if (typeof fallback === 'function') {
        return fallback(this.state.error, this.resetError);
      }

      if (fallback) {
        return fallback;
      }

      return <DefaultErrorFallback error={this.state.error} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}

// 默认错误回退 UI
interface DefaultErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

function DefaultErrorFallback({ error, resetError }: DefaultErrorFallbackProps): JSX.Element {
  const errorInfo = isAppError(error)
    ? { code: error.code, message: error.message }
    : { code: ErrorCode.UNKNOWN, message: error.message };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 bg-[var(--vscode-editor-background)] text-[var(--vscode-editor-foreground)]">
      <div className="max-w-md text-center">
        <h2 className="text-xl font-semibold mb-4 text-[var(--vscode-errorForeground)]">
          出错了
        </h2>
        <p className="mb-2 text-sm opacity-80">
          错误代码: {errorInfo.code}
        </p>
        <p className="mb-6 text-sm">
          {errorInfo.message}
        </p>
        <button
          onClick={resetError}
          className="px-4 py-2 bg-[var(--vscode-button-background)] text-[var(--vscode-button-foreground)] rounded hover:bg-[var(--vscode-button-hoverBackground)] transition-colors"
        >
          重试
        </button>
      </div>
    </div>
  );
}

export default ErrorBoundary;
