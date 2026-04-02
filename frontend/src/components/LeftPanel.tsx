import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInfiniteScroll } from '../hooks';
import { itemsApi } from '../services';
import type { Item } from '../types';
import { AddItemForm } from './AddItemForm';
import { ItemList } from './ItemList';
import { SearchBar } from './SearchBar';

interface LeftPanelProps {
  selectedIds: Set<number>;
  onSelect: (id: number) => void;
  onDeselect: (id: number) => void;
  onItemAdded: () => void;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  selectedIds,
  onSelect,
  onDeselect,
  onItemAdded,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterId, setFilterId] = useState<number | undefined>(undefined);
  const dropTargetId = useRef<number | null>(null);

  const fetchItems = useCallback(async (page: number) => {
    const excludeIds = Array.from(selectedIds);
    try {
      if (searchQuery) {
        const result = await itemsApi.searchItems({
          query: searchQuery,
          page,
          pageSize: 20,
          excludeIds,
        });
        return { items: result.items, hasMore: result.hasMore, total: result.total };
      } else if (filterId !== undefined) {
        const result = await itemsApi.getItems({
          page,
          pageSize: 20,
          excludeIds,
          filterId,
        });
        return { items: result.items, hasMore: result.hasMore, total: result.total };
      } else {
        const result = await itemsApi.getItems({
          page,
          pageSize: 20,
          excludeIds,
        });
        return { items: result.items, hasMore: result.hasMore, total: result.total };
      }
    } catch (error) {
      console.error('Error fetching items:', error);
      return { items: [], hasMore: false, total: 0 };
    }
  }, [searchQuery, filterId, selectedIds]);

  const {
    items,
    loading,
    hasMore,
    total,
    observerTarget,
    reset,
    setItems,
  } = useInfiniteScroll<Item>({
    fetchItems,
  });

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
    console.log('LeftPanel: Drag started for item', id);
    // Store dragged ID globally, mark as from left panel
    (window as any).__draggedId = id;
    (window as any).__draggedFromRight = false;
  }, []);

  const handleAddItem = useCallback(async (id?: number) => {
    const result = await itemsApi.addItem(id);
    if (result.id > 0) {
      onItemAdded();
    } else {
      throw new Error('ID already exists');
    }
  }, [onItemAdded]);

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

    if (draggedFromRight) {
      onSelect(draggedItemId);
      return;
    }

    if (draggedItemId === null || draggedItemId === undefined) {
      return;
    }

    if (draggedItemId === targetId) {
      return;
    }

    const currentIds = items.map(item => item.id);
    const draggedIndex = currentIds.indexOf(draggedItemId);
    const targetIndex = currentIds.indexOf(targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      currentIds.splice(draggedIndex, 1);
      currentIds.splice(targetIndex, 0, draggedItemId);

      setItems(prev => {
        const itemMap = new Map(prev.map(item => [item.id, item]));
        return currentIds
          .map((id, index) => {
            const item = itemMap.get(id);
            return item ? { ...item, order: index } : null;
          })
          .filter((item): item is Item => item !== null)
          .sort((a, b) => a.order - b.order);
      });
    }

    itemsApi.reorderItems(currentIds, 'left')
      .catch(error => {
        console.error('Failed to reorder items:', error);
      });
  }, [items, setItems, onSelect]);

  // Reset when search or selection changes
  useEffect(() => {
    reset();
  }, [searchQuery, filterId, selectedIds.size, reset]);

  return (
    <div className="panel left-panel">
      <h2>Все элементы ({total})</h2>
      
      <SearchBar
        placeholder="Search by ID..."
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

      <AddItemForm onAdd={handleAddItem} />

      <div className="items-container">
        <ItemList
          items={items}
          selectedIds={selectedIds}
          onSelect={onSelect}
          onDeselect={onDeselect}
          loading={loading}
          hasMore={hasMore}
          observerTarget={observerTarget}
          draggable={true}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          emptyMessage={searchQuery ? 'No items found' : 'No items available'}
        />
      </div>
    </div>
  );
};
