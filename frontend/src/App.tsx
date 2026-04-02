import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { LeftPanel, RightPanel } from './components';
import { selectionApi } from './services';

function App() {
  const [selectedIdsArray, setSelectedIdsArray] = useState<number[]>([]);
  const [initialized, setInitialized] = useState(false);
  const draggedId = useRef<number | null>(null);

  useEffect(() => {
    const loadSelection = async () => {
      try {
        const { ids } = await selectionApi.getSelectedIds();
        setSelectedIdsArray(ids);
      } catch (error) {
        console.error('Failed to load selection:', error);
      } finally {
        setInitialized(true);
      }
    };

    loadSelection();
  }, []);

  const selectedIds = useMemo(() => new Set(selectedIdsArray), [selectedIdsArray]);

  const handleSelect = useCallback((id: number) => {
    setSelectedIdsArray(prev => {
      if (prev.includes(id)) return prev;
      return [...prev, id];
    });

    selectionApi.selectItemWithOrder(id, id).catch(error => {
      console.error('Failed to select item on server:', error);
      setSelectedIdsArray(prev => prev.filter(sid => sid !== id));
    });
  }, []);

  const handleDeselect = useCallback((id: number) => {
    setSelectedIdsArray(prev => prev.filter(sid => sid !== id));

    selectionApi.deselectItem(id).catch(error => {
      console.error('Failed to deselect item on server:', error);
      setSelectedIdsArray(prev => {
        if (!prev.includes(id)) return [...prev, id];
        return prev;
      });
    });
  }, []);

  const handleItemAdded = useCallback(() => {}, []);

  const handleDropOnRight = useCallback(() => {
    const id = draggedId.current;
    draggedId.current = null;

    if (id !== null) {
      setSelectedIdsArray(prev => {
        if (prev.includes(id)) return prev;
        return [...prev, id];
      });

      selectionApi.selectItemWithOrder(id, id).catch(error => {
        console.error('Failed to select item on server:', error);
        setSelectedIdsArray(prev => prev.filter(sid => sid !== id));
      });
    }
  }, []);

  if (!initialized) {
    return (
      <div className="app loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <main className="app-main">
        <LeftPanel
          selectedIds={selectedIds}
          onSelect={handleSelect}
          onDeselect={handleDeselect}
          onItemAdded={handleItemAdded}
        />

        <RightPanel
          selectedIds={selectedIds}
          onSelect={handleSelect}
          onDeselect={handleDeselect}
          onDrop={handleDropOnRight}
        />
      </main>
    </div>
  );
}

export default App;
