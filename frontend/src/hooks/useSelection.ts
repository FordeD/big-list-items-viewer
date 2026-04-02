import { useCallback, useEffect, useState } from 'react';
import { selectionApi } from '../services';
import type { SelectedItem } from '../types';

interface UseSelectionOptions {
  filterId?: number;
  searchQuery?: string;
}

export function useSelection(options: UseSelectionOptions = {}) {
  const { filterId, searchQuery } = options;
  
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const loadPage = useCallback(async (pageNum: number, append = false) => {
    setLoading(true);
    try {
      let result;
      if (searchQuery) {
        result = await selectionApi.searchSelectedItems({
          query: searchQuery,
          page: pageNum,
          pageSize: 20,
        });
      } else {
        result = await selectionApi.getSelectedItems({
          page: pageNum,
          pageSize: 20,
          filterId,
        });
      }
      
      setSelectedItems(prev => append ? [...prev, ...result.items] : result.items);
      setHasMore(result.hasMore);
      setTotalCount(result.total);
      setPage(pageNum + 1);
    } catch (error) {
      console.error('Failed to load selected items:', error);
    } finally {
      setLoading(false);
    }
  }, [filterId, searchQuery]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadPage(page, true);
    }
  }, [page, loading, hasMore, loadPage]);

  const refresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    loadPage(0, false);
  }, [loadPage]);

  const selectItem = useCallback(async (id: number) => {
    try {
      // Use ID as default order
      await selectionApi.selectItemWithOrder(id, id);
      refresh();
    } catch (error) {
      console.error('Failed to select item:', error);
    }
  }, [refresh]);

  const deselectItem = useCallback(async (id: number) => {
    try {
      await selectionApi.deselectItem(id);
      setSelectedItems(prev => prev.filter(item => item.id !== id));
      setTotalCount(prev => prev - 1);
    } catch (error) {
      console.error('Failed to deselect item:', error);
    }
  }, []);

  const reorderItems = useCallback(async (orderedIds: number[]) => {
    try {
      await selectionApi.reorderItems(orderedIds);
      // Update local state to reflect new order
      setSelectedItems(prev => {
        const itemMap = new Map(prev.map(item => [item.id, item]));
        return orderedIds
          .map((id, index) => {
            const item = itemMap.get(id);
            return item ? { ...item, order: index } : null;
          })
          .filter((item): item is SelectedItem => item !== null);
      });
    } catch (error) {
      console.error('Failed to reorder items:', error);
    }
  }, []);

  // Initial load and refresh on filter/search change
  useEffect(() => {
    refresh();
  }, [filterId, searchQuery]);

  return {
    selectedItems,
    loading,
    hasMore,
    totalCount,
    loadMore,
    refresh,
    selectItem,
    deselectItem,
    reorderItems,
  };
}
