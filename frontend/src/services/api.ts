import type {
  GetItemsParams,
  GetSelectedItemsParams,
  Item,
  ItemsApi,
  PaginatedResult,
  SearchItemsParams,
  SearchSelectedItemsParams,
  SelectedItem,
  SelectionApi,
} from '../types';

const API_BASE = '/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const itemsApi: ItemsApi = {
  async getItems(params: GetItemsParams): Promise<PaginatedResult<Item>> {
    const searchParams = new URLSearchParams({
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    });

    if (params.excludeIds?.length) {
      searchParams.set('excludeIds', params.excludeIds.join(','));
    }

    if (params.filterId !== undefined) {
      searchParams.set('filterId', params.filterId.toString());
    }

    return fetchApi<PaginatedResult<Item>>(`/items?${searchParams}`);
  },

  async searchItems(params: SearchItemsParams): Promise<PaginatedResult<Item>> {
    const searchParams = new URLSearchParams({
      query: params.query,
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    });

    if (params.excludeIds?.length) {
      searchParams.set('excludeIds', params.excludeIds.join(','));
    }

    return fetchApi<PaginatedResult<Item>>(`/items/search?${searchParams}`);
  },

  async addItem(id?: number): Promise<{ id: number }> {
    return fetchApi<{ id: number }>('/items', {
      method: 'POST',
      body: JSON.stringify({ id }),
    });
  },

  async getNextId(): Promise<{ nextId: number }> {
    return fetchApi<{ nextId: number }>('/items/next-id');
  },

  async reorderItems(orderedIds: number[], listType: 'left' | 'right'): Promise<void> {
    await fetchApi('/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds, listType }),
    });
  },
};

export const selectionApi: SelectionApi = {
  async getSelectedItems(params: GetSelectedItemsParams): Promise<PaginatedResult<SelectedItem>> {
    const searchParams = new URLSearchParams({
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    });

    if (params.filterId !== undefined) {
      searchParams.set('filterId', params.filterId.toString());
    }

    return fetchApi<PaginatedResult<SelectedItem>>(`/selection?${searchParams}`);
  },

  async searchSelectedItems(params: SearchSelectedItemsParams): Promise<PaginatedResult<SelectedItem>> {
    const searchParams = new URLSearchParams({
      query: params.query,
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    });

    return fetchApi<PaginatedResult<SelectedItem>>(`/selection/search?${searchParams}`);
  },

  async selectItem(id: number): Promise<void> {
    await fetchApi(`/selection/${id}`, { method: 'POST' });
  },

  async selectItemWithOrder(id: number, order: number): Promise<void> {
    await fetchApi(`/selection/${id}?order=${order}`, { method: 'POST' });
  },

  async deselectItem(id: number): Promise<void> {
    await fetchApi(`/selection/${id}`, { method: 'DELETE' });
  },

  async reorderItems(orderedIds: number[]): Promise<void> {
    await fetchApi('/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds, listType: 'right' }),
    });
  },

  async getSelectedIds(): Promise<{ ids: number[] }> {
    return fetchApi<{ ids: number[] }>('/selection/ids');
  },
};
