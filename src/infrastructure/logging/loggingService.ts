const isDev = import.meta.env.MODE === 'development';

// Central logger — the only place in the codebase where console.* is permitted
export const loggingService = {
  log(message: string, ...args: unknown[]): void {
    if (isDev) console.log(`[LOG] ${message}`, ...args);
  },

  info(message: string, ...args: unknown[]): void {
    if (isDev) console.info(`[INFO] ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]): void {
    console.warn(`[WARN] ${message}`, ...args);
  },

  error(message: string, error?: unknown): void {
    console.error(`[ERROR] ${message}`, error ?? '');
  },

  debug(message: string, ...args: unknown[]): void {
    if (isDev) console.debug(`[DEBUG] ${message}`, ...args);
  },
};
