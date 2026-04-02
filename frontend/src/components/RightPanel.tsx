import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelection } from '../hooks';
import type { SelectedItem } from '../types';
import { ItemList } from './ItemList';
import { SearchBar } from './SearchBar';

interface RightPanelProps {
  selectedIds: Set<number>;
  onSelect: (id: number) => void;
  onDeselect: (id: number) => void;
  onDrop: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  selectedIds,
  onSelect,
  onDeselect,
  onDrop,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterId, setFilterId] = useState<number | undefined>(undefined);
  const dropTargetId = useRef<number | null>(null);

  const {
    selectedItems,
    loading,
    hasMore,
    totalCount,
    loadMore,
    refresh,
    reorderItems,
  } = useSelection({
    filterId: filterId !== undefined && !searchQuery ? filterId : undefined,
    searchQuery: searchQuery || undefined,
  });

  const observerTarget = useRef<HTMLDivElement | null>(null);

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

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilterId(undefined);
  }, []);

  const handleSearchClear = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleFilterById = useCallback((id: number | undefined) => {
    setFilterId(id);
    setSearchQuery('');
  }, []);

  const handleDragStart = useCallback((id: number) => {
    (window as any).__draggedId = id;
    (window as any).__draggedFromRight = true;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, id: number) => {
    e.preventDefault();
    dropTargetId.current = id;
  }, []);

  const handleDrop = useCallback((targetId: number) => {
    const draggedItemId = (window as any).__draggedId;
    const draggedFromRight = (window as any).__draggedFromRight;
    dropTargetId.current = null;
    (window as any).__draggedId = null;
    (window as any).__draggedFromRight = null;

    if (!draggedFromRight) {
      onDrop();
      return;
    }

    if (draggedItemId === null || draggedItemId === undefined) {
      return;
    }

    if (draggedItemId === targetId) {
      return;
    }

    const newOrder = selectedItems.map(item => item.id);
    const draggedIndex = newOrder.indexOf(draggedItemId);
    const targetIndex = newOrder.indexOf(targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, draggedItemId);
      reorderItems(newOrder);
    }
  }, [selectedItems, onDrop, reorderItems]);

  const handleDeselect = useCallback((id: number) => {
    onDeselect(id);
  }, [onDeselect]);

  // Refresh when selectedIds changes (after drag from left panel or other actions)
  useEffect(() => {
    refresh();
  }, [selectedIds.size, refresh]);

  // Reset when filter changes
  useEffect(() => {
    refresh();
  }, [filterId, searchQuery]);

  return (
    <div className="panel right-panel">
      <h2>Выбранные элементы ({totalCount})</h2>
      
      <SearchBar
        placeholder="Search selected by ID..."
        onSearch={(query) => {
          const id = parseInt(query, 10);
          if (!isNaN(id)) {
            handleFilterById(id);
          } else {
            handleSearch(query);
          }
        }}
        onClear={() => {
          handleSearchClear();
          handleFilterById(undefined);
        }}
      />

      <div className="items-container">
        <ItemList<SelectedItem>
          items={selectedItems}
          selectedIds={selectedIds}
          onSelect={onSelect}
          onDeselect={handleDeselect}
          loading={loading}
          hasMore={hasMore}
          observerTarget={observerTarget}
          draggable={true}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          showDeselect={true}
          emptyMessage={searchQuery ? 'No selected items found' : 'No items selected'}
        />
      </div>
    </div>
  );
};
