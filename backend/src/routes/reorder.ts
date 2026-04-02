import { Request, Response, Router } from 'express';
import { ItemOrderService } from '../services/itemOrderService';
import { SelectionService } from '../services/selectionService';
import { ReorderRequest } from '../types';

export function createReorderRouter(
  itemOrderService: ItemOrderService,
  selectionService: SelectionService
): Router {
  const router = Router();

  /**
   * PUT /api/reorder
   * Смена порядка элементов в списке (левая или правая панель)
   * Body: { listType: 'left' | 'right', orderedIds: number[] }
   * 
   * Для левой панели (listType: 'left') - обновляем порядок для всех элементов, 
   * которые были перетащены (на основе их позиции в списке).
   * Для правой панели (listType: 'right') - обновляем порядок внутри выбранных элементов.
   * 
   * Статусы ответов:
   * - 200: Success - порядок успешно обновлен
   * - 204: No content - порядок не изменился, изменений не было
   * - 400: Bad request - неверные данные в запросе
   */
  router.put('/', (req: Request, res: Response) => {
    try {
      const { listType, orderedIds }: ReorderRequest = req.body;

      if (!listType || !['left', 'right'].includes(listType)) {
        return res.status(400).json({ error: 'Invalid listType. Must be "left" or "right"' });
      }

      if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
        return res.status(400).json({ error: 'orderedIds must be a non-empty array' });
      }

      const uniqueIds = new Set(orderedIds);
      if (uniqueIds.size !== orderedIds.length) {
        return res.status(400).json({ error: 'orderedIds contains duplicates' });
      }

      if (listType === 'left') {
        orderedIds.forEach((id, index) => {
          itemOrderService.setOrder(id, index);
        });
      } else {
        selectionService.reorderItems(orderedIds);
      }

      return res.status(200).json({ message: 'Items reordered' });
    } catch (error) {
      console.error('Error reordering items:', error);
      return res.status(400).json({ error: 'Failed to reorder items' });
    }
  });

  return router;
}
