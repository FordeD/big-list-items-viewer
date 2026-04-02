import React from 'react';
import type { Item as ItemType } from '../types';

interface ItemProps {
  item: ItemType;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onDeselect?: (id: number) => void;
  draggable?: boolean;
  onDragStart?: (id: number) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (id: number) => void;
  showDeselect?: boolean;
}

export const Item: React.FC<ItemProps> = ({
  item,
  isSelected,
  onSelect,
  onDeselect,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
  showDeselect = false,
}) => {
  const handleSelect = () => {
    if (isSelected && onDeselect) {
      onDeselect(item.id);
    } else {
      onSelect(item.id);
    }
  };

  return (
    <div
      className={`item ${isSelected ? 'selected' : ''}`}
      draggable={draggable}
      onDragStart={() => onDragStart?.(item.id)}
      onDragOver={onDragOver}
      onDrop={(e) => {
        e.preventDefault();
        onDrop?.(item.id);
      }}
    >
      <span className="item-id">#{item.id}</span>
      <button
        className={`item-button ${isSelected ? 'deselect' : 'select'}`}
        onClick={handleSelect}
      >
        {isSelected && showDeselect ? '−' : '+'}
      </button>
    </div>
  );
};
