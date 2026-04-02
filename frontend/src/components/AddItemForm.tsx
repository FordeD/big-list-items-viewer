import React, { useCallback, useState } from 'react';

interface AddItemFormProps {
  onAdd: (id?: number) => Promise<void>;
}

export const AddItemForm: React.FC<AddItemFormProps> = ({ onAdd }) => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!value.trim()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const id = value.trim() ? parseInt(value, 10) : undefined;

      if (value.trim() && (isNaN(id!) || id! <= 0)) {
        setError('ID must be a positive number');
        return;
      }

      await onAdd(id);
      setValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item');
    } finally {
      setLoading(false);
    }
  }, [value, onAdd]);

  return (
    <form className="add-item-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <input
          type="number"
          className="item-id-input"
          placeholder="Enter new ID"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          min="1"
          disabled={loading}
        />
        <button
          type="submit"
          className="add-button"
          disabled={loading || !value.trim()}
        >
          {loading ? 'Adding...' : 'Add'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
    </form>
  );
};
