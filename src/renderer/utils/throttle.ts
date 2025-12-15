/**
 * Throttle function - limits the rate at which a function can fire
 * @param func The function to throttle
 * @param delay The delay in milliseconds
 * @returns A throttled version of the function
 */
export function throttle<T extends (...args: any[]) => void>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastExecTime = 0;

  return function (this: any, ...args: Parameters<T>) {
    const currentTime = Date.now();
    const elapsed = currentTime - lastExecTime;

    const execute = () => {
      lastExecTime = currentTime;
      func.apply(this, args);
    };

    if (elapsed >= delay) {
      execute();
    } else {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(execute, delay - elapsed);
    }
  };
}
