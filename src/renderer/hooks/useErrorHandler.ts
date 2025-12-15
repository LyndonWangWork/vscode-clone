import { useCallback, useState } from 'react';
import { ErrorCode, AppError, createError, isAppError } from '../../shared/types/errors';

interface ErrorState {
  error: AppError | null;
  hasError: boolean;
}

interface UseErrorHandlerReturn extends ErrorState {
  handleError: (error: unknown, fallbackCode?: ErrorCode) => AppError;
  clearError: () => void;
  setError: (code: ErrorCode, message?: string, details?: unknown) => void;
}

export function useErrorHandler(): UseErrorHandlerReturn {
  const [state, setState] = useState<ErrorState>({
    error: null,
    hasError: false,
  });

  const handleError = useCallback(
    (error: unknown, fallbackCode: ErrorCode = ErrorCode.UNKNOWN): AppError => {
      let appError: AppError;

      if (isAppError(error)) {
        appError = error;
      } else if (error instanceof Error) {
        appError = createError(fallbackCode, error.message, { originalError: error });
      } else {
        appError = createError(fallbackCode, String(error));
      }

      setState({ error: appError, hasError: true });
      console.error(`[Error ${appError.code}]`, appError.message, appError.details);

      return appError;
    },
    []
  );

  const clearError = useCallback(() => {
    setState({ error: null, hasError: false });
  }, []);

  const setError = useCallback(
    (code: ErrorCode, message?: string, details?: unknown) => {
      const appError = createError(code, message, details);
      setState({ error: appError, hasError: true });
    },
    []
  );

  return {
    ...state,
    handleError,
    clearError,
    setError,
  };
}

export default useErrorHandler;
