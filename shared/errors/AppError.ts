
export type AppErrorCode =
  | 'NETWORK'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'AUTH_FAILED'
  | 'NO_SELECTION'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    public code: AppErrorCode,
    message: string,
    public options: { cause?: unknown; details?: Record<string, unknown> } = {}
  ) {
    super(message);
    this.name = 'AppError';
  }

  toString() {
    return `AppError (code: ${this.code}): ${this.message}` + this.options ? `\n${JSON.stringify(this.options)}` : ""
  }
}
