import * as fs from 'fs';
import * as path from 'path';
import { Item, PaginatedResult } from '../types';
import { ItemOrderService } from './itemOrderService';
import { RequestQueue } from './queue';
import { RateLimiter } from './rateLimiter';

const DATA_PATH = path.join(__dirname, '..', 'data.json');

export class ItemsService {
  private items: Item[] = [];
  private newItemsQueue: RequestQueue<number> = new RequestQueue<number>();
  private addBatchLimiter: RateLimiter = new RateLimiter(10000); // 10 секунд
  private orderService: ItemOrderService;
  private nextId: number = 1000001;

  constructor(orderService: ItemOrderService) {
    this.orderService = orderService;
    this.loadItems();
  }

  // Загрузка элементов из файла при старте
  private loadItems(): void {
    try {
      const data = fs.readFileSync(DATA_PATH, 'utf-8');
      this.items = JSON.parse(data);
      console.log(`Loaded ${this.items.length} items from data.json`);
    } catch (error) {
      console.error('Error loading data.json:', error);
      this.items = [];
    }
  }

  // Сохранение новых элементов пачкой раз в 10 секунд
  private saveNewItems(): void {
    const newItems = this.newItemsQueue.drain(1000);

    if (newItems.length === 0) {
      return;
    }

    const itemsToAdd = newItems.map(item => ({ id: item.data }));

    this.items = [...this.items, ...itemsToAdd];

    const maxNewId = Math.max(...newItems.map(item => item.data));
    this.nextId = Math.max(this.nextId, maxNewId + 1);

    console.log(`Batch added ${itemsToAdd.length} new items. Total: ${this.items.length}`);
  }

  // Добавление нового элемента в очередь на создание
  queueNewItem(id?: number): number {
    const newId = id ?? this.nextId;

    if (this.items.some(item => item.id === newId)) {
      return -1;
    }

    const added = this.newItemsQueue.add(`item-${newId}`, newId);

    if (added) {
      // Планируем сохранение пачки раз в 10 секунд
      this.addBatchLimiter.schedule(() => this.saveNewItems());

      // Добавляем в память сразу для мгновенного ответа
      this.items.push({ id: newId });
      this.nextId = Math.max(this.nextId, newId + 1);

      return newId;
    }

    return -1;
  }

  // Получение элементов с пагинацией, фильтрацией и сортировкой по order
  getItems(options: {
    page: number;
    pageSize: number;
    excludeIds?: number[];
    filterId?: number;
  }): PaginatedResult<Item & { order: number }> {
    const { page, pageSize, excludeIds = [], filterId } = options;
    
    let filtered = this.items;

    if (filterId !== undefined) {
      filtered = filtered.filter(item => item.id === filterId);
    }

    if (excludeIds.length > 0) {
      const excludeSet = new Set(excludeIds);
      filtered = filtered.filter(item => !excludeSet.has(item.id));
    }

    const itemsWithOrder = filtered.map(item => ({
      ...item,
      order: this.orderService.getOrder(item.id),
    }));
    
    itemsWithOrder.sort((a, b) => a.order - b.order);

    const total = itemsWithOrder.length;
    const start = page * pageSize;
    const end = start + pageSize;
    const items = itemsWithOrder.slice(start, end);

    return {
      items,
      total,
      hasMore: end < total,
    };
  }

  // Поиск элементов по ID с пагинацией и сортировкой по order
  searchItems(options: {
    query: string;
    page: number;
    pageSize: number;
    excludeIds?: number[];
  }): PaginatedResult<Item & { order: number }> {
    const { query, page, pageSize, excludeIds = [] } = options;
    
    let filtered = this.items.filter(item => 
      item.id.toString().includes(query)
    );

    if (excludeIds.length > 0) {
      const excludeSet = new Set(excludeIds);
      filtered = filtered.filter(item => !excludeSet.has(item.id));
    }

    const itemsWithOrder = filtered.map(item => ({
      ...item,
      order: this.orderService.getOrder(item.id),
    }));
    
    itemsWithOrder.sort((a, b) => a.order - b.order);

    const total = itemsWithOrder.length;
    const start = page * pageSize;
    const end = start + pageSize;
    const items = itemsWithOrder.slice(start, end);

    return {
      items,
      total,
      hasMore: end < total,
    };
  }

  // Изменение порядка элементов
  reorderItems(orderedIds: number[]): void {
    this.orderService.reorderItems(orderedIds);
  }

  // Получение общего количества элементов
  getTotalCount(): number {
    return this.items.length;
  }

  // Получение следующего ID для нового элемента
  getNextId(): number {
    return this.nextId;
  }
}
