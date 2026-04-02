import { Request, Response, Router } from 'express';
import { SelectionService } from '../services/selectionService';

const DEFAULT_PAGE_SIZE = 20;

export function createSelectionRouter(selectionService: SelectionService): Router {
  const router = Router();

  /**
   * GET /api/selection
   * Получение списка выбранных элементов с поддержкой пагинации и фильтрации по ID
   * Query params: page, pageSize, filterId
   */
  router.get('/', (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string, 10) || 0;
      const pageSize = parseInt(req.query.pageSize as string, 10) || DEFAULT_PAGE_SIZE;
      const filterId = req.query.filterId 
        ? parseInt(req.query.filterId as string, 10)
        : undefined;

      const result = selectionService.getSelectedItems({
        page,
        pageSize,
        filterId,
      });

      res.json(result);
    } catch (error) {
      console.error('Error getting selected items:', error);
      res.status(500).json({ error: 'Failed to get selected items' });
    }
  });

  /**
   * GET /api/selection/search
   * Поиск выбранных элементов по ID с поддержкой пагинации
   * Query params: query, page, pageSize
   */
  router.get('/search', (req: Request, res: Response) => {
    try {
      const query = req.query.query as string || '';
      const page = parseInt(req.query.page as string, 10) || 0;
      const pageSize = parseInt(req.query.pageSize as string, 10) || DEFAULT_PAGE_SIZE;

      if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' });
      }

      const result = selectionService.searchSelectedItems({
        query,
        page,
        pageSize,
      });

      res.json(result);
    } catch (error) {
      console.error('Error searching selected items:', error);
      res.status(500).json({ error: 'Failed to search selected items' });
    }
  });

  /**
   * POST /api/selection/:id
   * Добавление элемента в список выбранных элементов
   * Query params: order (optional, defaults to ID)
   */
  router.post('/:id', (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      const order = req.query.order ? parseInt(req.query.order as string, 10) : undefined;
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const success = selectionService.select(id, order);
      
      if (!success) {
        return res.status(400).json({ error: 'Item already selected' });
      }

      res.status(201).json({ id, order: order ?? id, message: 'Item selected' });
    } catch (error) {
      console.error('Error selecting item:', error);
      res.status(500).json({ error: 'Failed to select item' });
    }
  });

  /**
   * DELETE /api/selection/:id
   * Удаление элемента из списка выбранных элементов
   */
  router.delete('/:id', (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const success = selectionService.deselect(id);
      
      if (!success) {
        return res.status(404).json({ error: 'Item not selected' });
      }

      res.json({ id, message: 'Item deselected' });
    } catch (error) {
      console.error('Error deselecting item:', error);
      res.status(500).json({ error: 'Failed to deselect item' });
    }
  });

  /**
   * PUT /api/selection/reorder
   * Обновление порядка выбранных элементов
   * Body: { orderedIds: number[] }
   */
  router.put('/reorder', (req: Request, res: Response) => {
    try {
      const { orderedIds } = req.body;
      
      if (!Array.isArray(orderedIds)) {
        return res.status(400).json({ error: 'orderedIds must be an array' });
      }

      selectionService.reorderItems(orderedIds);

      res.json({ message: 'Items reordered' });
    } catch (error) {
      console.error('Error reordering items:', error);
      res.status(500).json({ error: 'Failed to reorder items' });
    }
  });

  /**
   * GET /api/selection/ids
   * Получение всех выбранных ID в порядке их выбора
   */
  router.get('/ids', (req: Request, res: Response) => {
    try {
      const ids = selectionService.getAllSelectedIds();
      res.json({ ids });
    } catch (error) {
      console.error('Error getting selected IDs:', error);
      res.status(500).json({ error: 'Failed to get selected IDs' });
    }
  });

  /**
   * POST /api/selection/check
   * Проверка, какие из переданных ID выбраны
   * Body: { ids: number[] }
   */
  router.post('/check', (req: Request, res: Response) => {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids)) {
        return res.status(400).json({ error: 'ids must be an array' });
      }

      const selectionState = selectionService.getSelectionState(ids);
      const result: Record<number, boolean> = {};
      selectionState.forEach((isSelected, id) => {
        result[id] = isSelected;
      });

      res.json({ selected: result });
    } catch (error) {
      console.error('Error checking selection:', error);
      res.status(500).json({ error: 'Failed to check selection' });
    }
  });

  /**
   * GET /api/selection/count
   * Получение общего количества выбранных элементов
   */
  router.get('/count', (req: Request, res: Response) => {
    try {
      const count = selectionService.getTotalCount();
      res.json({ count });
    } catch (error) {
      console.error('Error getting count:', error);
      res.status(500).json({ error: 'Failed to get count' });
    }
  });

  return router;
}
