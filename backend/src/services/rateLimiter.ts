// Класс для ограничения частоты выполнения функций
// Каждый вызов обрабатывается отдельно с интервалом minInterval
export class RateLimiter {
  private lastExecutionTime: number = 0;
  private minInterval: number;
  private pendingCallbacks: Array<() => void> = [];
  private timer: NodeJS.Timeout | null = null;
  private isProcessing: boolean = false;

  constructor(intervalMs: number) {
    this.minInterval = intervalMs;
  }

  // Добавить callback в очередь на выполнение
  schedule(callback: () => void): void {
    this.pendingCallbacks.push(callback);
    this.tryExecute();
  }

  // Попытаться выполнить следующий callback, если прошло достаточно времени
  private tryExecute(): void {
    if (this.timer !== null || this.isProcessing) {
      return;
    }

    const now = Date.now();
    const timeSinceLastExecution = now - this.lastExecutionTime;
    const delay = Math.max(0, this.minInterval - timeSinceLastExecution);

    if (delay === 0) {
      this.executeNext();
    } else {
      this.timer = setTimeout(() => {
        this.executeNext();
      }, delay);
    }
  }

  // Выполнить следующий callback из очереди
  private executeNext(): void {
    if (this.pendingCallbacks.length === 0) {
      this.timer = null;
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    this.timer = null;

    const callback = this.pendingCallbacks.shift()!;
    callback();

    this.lastExecutionTime = Date.now();
    this.isProcessing = false;

    if (this.pendingCallbacks.length > 0) {
      this.tryExecute();
    }
  }
}
