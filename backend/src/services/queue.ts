import { QueueItem } from '../types';

export class RequestQueue<T> {
  private queue: QueueItem<T>[] = [];
  private processedIds = new Set<string>();
  private maxAge: number;

  constructor(maxAgeMs: number = 60000) {
    this.maxAge = maxAgeMs;
  }

  /**
   * Добавить запрос в очередь, если его ID не был обработан и не находится в очереди
   * @param id Уникальный идентификатор запроса 
   * @param data Данные запроса
   * @returns true, если запрос добавлен, false, если это дубликат
   */
  add(id: string, data: T): boolean {
    this.cleanupProcessedIds();

    if (this.processedIds.has(id)) {
      return false;
    }

    if (this.queue.some(item => item.id === id)) {
      return false;
    }

    this.queue.push({
      id,
      data,
      timestamp: Date.now(),
    });

    return true;
  }

  // Получить и удалить из очереди до N запросов, которые не старше maxAge
  drain(limit: number): QueueItem<T>[] {
    const items = this.queue.splice(0, limit);
    items.forEach(item => this.processedIds.add(item.id));
    return items;
  }

  // Получить текущую длину очереди
  get length(): number {
    return this.queue.length;
  }

  // Очистить старые обработанные ID, чтобы предотвратить бесконечный рост
  private cleanupProcessedIds() {
    if (this.processedIds.size > 10000) {
      this.processedIds.clear();
    }
  }

  // Полностью очистить очередь и обработанные ID
  clear(): void {
    this.queue = [];
    this.processedIds.clear();
  }
}
