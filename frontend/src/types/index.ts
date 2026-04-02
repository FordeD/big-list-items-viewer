export interface Item {
  id: number;
  order: number;
}

export interface SelectedItem extends Item {
  order: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}

export interface ItemsApi {
  getItems: (params: GetItemsParams) => Promise<PaginatedResult<Item>>;
  searchItems: (params: SearchItemsParams) => Promise<PaginatedResult<Item>>;
  addItem: (id?: number) => Promise<{ id: number }>;
  getNextId: () => Promise<{ nextId: number }>;
  reorderItems: (orderedIds: number[], listType: 'left' | 'right') => Promise<void>;
}

export interface SelectionApi {
  getSelectedItems: (params: GetSelectedItemsParams) => Promise<PaginatedResult<SelectedItem>>;
  searchSelectedItems: (params: SearchSelectedItemsParams) => Promise<PaginatedResult<SelectedItem>>;
  selectItem: (id: number) => Promise<void>;
  selectItemWithOrder: (id: number, order: number) => Promise<void>;
  deselectItem: (id: number) => Promise<void>;
  reorderItems: (orderedIds: number[]) => Promise<void>;
  getSelectedIds: () => Promise<{ ids: number[] }>;
}

export interface GetItemsParams {
  page: number;
  pageSize: number;
  excludeIds?: number[];
  filterId?: number;
}

export interface SearchItemsParams {
  query: string;
  page: number;
  pageSize: number;
  excludeIds?: number[];
}

export interface GetSelectedItemsParams {
  page: number;
  pageSize: number;
  filterId?: number;
}

export interface SearchSelectedItemsParams {
  query: string;
  page: number;
  pageSize: number;
}
