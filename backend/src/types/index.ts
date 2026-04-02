export type ListType = 'left' | 'right';

export interface ReorderRequest {
  listType: ListType;
  orderedIds: number[];
}

export type QueueItem<T> = {
  id: string;
  data: T;
  timestamp: number;
};

export interface Item {
  id: number;
}

export interface SelectedItem {
  id: number;
  order: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}
