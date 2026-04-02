import { SelectedItem } from '../types';
import { RequestQueue } from './queue';
import { RateLimiter } from './rateLimiter';

export class SelectionService {
  private selectedItems: Map<number, SelectedItem> = new Map();
  private changesQueue: RequestQueue<{ type: string; id: number; order?: number }> = 
    new RequestQueue<{ type: string; id: number; order?: number }>();
  private updateLimiter: RateLimiter = new RateLimiter(1000);

  // Получить выбранные элементы с пагинацией и опциональным фильтром
  select(id: number, order?: number): boolean {
    if (this.selectedItems.has(id)) {
      return false;
    }

    const itemOrder = order !== undefined ? order : id;
    this.selectedItems.set(id, { id, order: itemOrder });
    
    this.changesQueue.add(`select-${id}`, { type: 'select', id, order: itemOrder });
    this.updateLimiter.schedule(() => this.processChanges());

    return true;
  }

  // Удалить элемент из спика выбранных элементов
  deselect(id: number): boolean {
    if (!this.selectedItems.has(id)) {
      return false;
    }

    this.selectedItems.delete(id);
    
    this.changesQueue.add(`deselect-${id}`, { type: 'deselect', id });
    this.updateLimiter.schedule(() => this.processChanges());

    return true;
  }

  // Обновить порядок для нескольких элементов
  reorderItems(orderedIds: number[]): void {
    orderedIds.forEach((id, index) => {
      const item = this.selectedItems.get(id);
      if (item) {
        item.order = index;
        this.changesQueue.add(`reorder-${id}`, { type: 'reorder', id, order: index });
      }
    });
    this.updateLimiter.schedule(() => this.processChanges());
  }

  // Обработка накопленных изменений
  private processChanges(): void {
    const changes = this.changesQueue.drain(1000);
    if (changes.length > 0) {
      console.log(`Processed ${changes.length} selection changes`);
    }
  }

  // Получить выбранные элементы с пагинацией и опциональным фильтром
  getSelectedItems(options: {
    page: number;
    pageSize: number;
    filterId?: number;
  }): { items: SelectedItem[]; total: number; hasMore: boolean } {
    const { page, pageSize, filterId } = options;

    let items = Array.from(this.selectedItems.values());

    if (filterId !== undefined) {
      items = items.filter(item => item.id === filterId);
    }

    items.sort((a, b) => a.order - b.order);

    const total = items.length;
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedItems = items.slice(start, end);

    return {
      items: paginatedItems,
      total,
      hasMore: end < total,
    };
  }

  // Поиск выбранных элементов по ID с пагинацией
  searchSelectedItems(options: {
    query: string;
    page: number;
    pageSize: number;
  }): { items: SelectedItem[]; total: number; hasMore: boolean } {
    const { query, page, pageSize } = options;

    let items = Array.from(this.selectedItems.values()).filter(item =>
      item.id.toString().includes(query)
    );

    items.sort((a, b) => a.order - b.order);

    const total = items.length;
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedItems = items.slice(start, end);

    return {
      items: paginatedItems,
      total,
      hasMore: end < total,
    };
  }

  // Получить все выбранные ID в актуальном порядке
  getAllSelectedIds(): number[] {
    return Array.from(this.selectedItems.values())
      .sort((a, b) => a.order - b.order)
      .map(item => item.id);
  }

  // Получить состояние выбора для списка ID
  getSelectionState(ids: number[]): Map<number, boolean> {
    const result = new Map<number, boolean>();
    ids.forEach(id => {
      result.set(id, this.selectedItems.has(id));
    });
    return result;
  }

  // Получить общее количество выбранных элементов
  getTotalCount(): number {
    return this.selectedItems.size;
  }
}
