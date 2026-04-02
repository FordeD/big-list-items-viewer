import { RateLimiter } from './rateLimiter';
import { RequestQueue } from './queue';

export class ItemOrderService {
  private customOrder: Map<number, number> = new Map();
  private changesQueue: RequestQueue<{ id: number; order: number }> = 
    new RequestQueue<{ id: number; order: number }>();
  private updateLimiter: RateLimiter = new RateLimiter(1000); // 1 second

  // Изменение порядка для элемента (для ручного изменения порядка)
  setOrder(id: number, order: number): void {
    this.customOrder.set(id, order);
    
    this.changesQueue.add(`order-${id}`, { id, order });
    this.updateLimiter.schedule(() => this.processChanges());
  }

  // Изменение порядка для нескольких элементов (для drag & drop)
  reorderItems(orderedIds: number[]): void {
    orderedIds.forEach((id, index) => {
      this.customOrder.set(id, index);
      this.changesQueue.add(`reorder-${id}`, { id, order: index });
    });
    this.updateLimiter.schedule(() => this.processChanges());
  }

  //Получение порядка для элемента (для сортировки при выдаче)
  getOrder(id: number): number {
    return this.customOrder.get(id) ?? id;
  }

  // Получение порядка для нескольких элементов
  getOrders(ids: number[]): Map<number, number> {
    const result = new Map<number, number>();
    ids.forEach(id => {
      result.set(id, this.getOrder(id));
    });
    return result;
  }

  // Обработка накопленных изменений порядка
  private processChanges(): void {
    const changes = this.changesQueue.drain(1000);
    if (changes.length > 0) {
      console.log(`Processed ${changes.length} item order changes`);
    }
  }

  // Очистка порядка для элемента (например, при удалении)
  clearOrder(id: number): void {
    this.customOrder.delete(id);
  }
}
