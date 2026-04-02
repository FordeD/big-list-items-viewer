import React from 'react';
import { Item } from './Item';

interface ItemListProps<T extends { id: number; order: number }> {
  items: T[];
  selectedIds: Set<number>;
  onSelect: (id: number) => void;
  onDeselect?: (id: number) => void;
  loading?: boolean;
  hasMore?: boolean;
  observerTarget: React.RefObject<HTMLDivElement>;
  draggable?: boolean;
  onDragStart?: (id: number) => void;
  onDragOver?: (e: React.DragEvent, id: number) => void;
  onDrop?: (targetId: number) => void;
  showDeselect?: boolean;
  emptyMessage?: string;
}

export function ItemList<T extends { id: number; order: number }>({
  items,
  selectedIds,
  onSelect,
  onDeselect,
  loading = false,
  hasMore = false,
  observerTarget,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
  showDeselect = false,
  emptyMessage = 'No items',
}: ItemListProps<T>) {
  const handleDragStart = (id: number) => {
    onDragStart?.(id);
  };

  const handleDragOver = (e: React.DragEvent, id: number) => {
    e.preventDefault();
    onDragOver?.(e, id);
  };

  const handleDrop = (targetId: number) => {
    onDrop?.(targetId);
  };

  if (items.length === 0 && !loading) {
    return (
      <div className="item-list empty">
        <div className="empty-message">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="item-list">
      {items.map((item) => (
        <Item
          key={item.id}
          item={item}
          isSelected={selectedIds.has(item.id)}
          onSelect={onSelect}
          onDeselect={onDeselect}
          draggable={draggable}
          onDragStart={handleDragStart}
          onDragOver={(e) => handleDragOver(e, item.id)}
          onDrop={handleDrop}
          showDeselect={showDeselect}
        />
      ))}
      
      {loading && (
        <div className="loading">Loading...</div>
      )}
      
      {hasMore && (
        <div ref={observerTarget} className="scroll-target">
          {loading ? '' : ' '}
        </div>
      )}
    </div>
  );
}
