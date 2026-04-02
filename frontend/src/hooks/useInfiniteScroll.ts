import { useCallback, useEffect, useRef, useState } from 'react';

interface UseInfiniteScrollOptions<T> {
  fetchItems: (page: number) => Promise<{ items: T[]; hasMore: boolean; total: number }>;
  pageSize?: number;
  excludeIds?: number[];
}

export function useInfiniteScroll<T extends { id: number }>(
  options: UseInfiniteScrollOptions<T>
): {
  items: T[];
  loading: boolean;
  hasMore: boolean;
  total: number;
  error: string | null;
  observerTarget: React.RefObject<HTMLDivElement>;
  loadMore: () => Promise<void>;
  reset: () => void;
  setItems: React.Dispatch<React.SetStateAction<T[]>>;
} {
  const { fetchItems, excludeIds = [] } = options;
  
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const observerTarget = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    const currentPage = page;
    setLoading(true);
    setError(null);

    try {
      const result = await fetchItems(currentPage);
      
      // Deduplicate items by ID
      setItems(prev => {
        const existingIds = new Set(prev.map(item => item.id));
        const newItems = result.items.filter(item => !existingIds.has(item.id));
        return [...prev, ...newItems];
      });
      
      setHasMore(result.hasMore);
      setTotal(result.total);
      setPage(prev => prev + 1);
    } catch (err) {
      console.error('Failed to load items:', err);
      setError(err instanceof Error ? err.message : 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore, fetchItems]);

  const reset = useCallback(() => {
    setItems([]);
    setPage(0);
    setHasMore(true);
    setTotal(0);
    setError(null);
  }, []);

  // Load first page when items is empty and we should have data
  useEffect(() => {
    if (items.length === 0 && hasMore && !loading) {
      loadMore();
    }
  }, [items.length, hasMore, loading, loadMore]);

  // Reload when excludeIds length changes (new selections/deselections)
  useEffect(() => {
    reset();
  }, [excludeIds.length, reset]);

  // Setup intersection observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [loadMore, hasMore, loading]);

  return {
    items,
    loading,
    hasMore,
    total,
    error,
    observerTarget,
    loadMore,
    reset,
    setItems,
  };
}
