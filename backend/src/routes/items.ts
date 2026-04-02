import { Request, Response, Router } from 'express';
import { ItemsService } from '../services/itemsService';

const DEFAULT_PAGE_SIZE = 20;

export function createItemsRouter(itemsService: ItemsService): Router {
  const router = Router();

  /**
   * GET /api/items
   * Получение списка элементов с поддержкой пагинации, фильтрации и исключения ID
   * Query params: page, pageSize, excludeIds (comma-separated), filterId
   */
  router.get('/', (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string, 10) || 0;
      const pageSize = parseInt(req.query.pageSize as string, 10) || DEFAULT_PAGE_SIZE;
      const excludeIds = req.query.excludeIds 
        ? (req.query.excludeIds as string).split(',').map(id => parseInt(id, 10))
        : undefined;
      const filterId = req.query.filterId 
        ? parseInt(req.query.filterId as string, 10)
        : undefined;

      const result = itemsService.getItems({
        page,
        pageSize,
        excludeIds,
        filterId,
      });

      res.json(result);
    } catch (error) {
      console.error('Error getting items:', error);
      res.status(500).json({ error: 'Failed to get items' });
    }
  });

  /**
   * GET /api/items/search
   * Поиск элементов по ID с поддержкой пагинации
   * Query params: query, page, pageSize, excludeIds (comma-separated)
   */
  router.get('/search', (req: Request, res: Response) => {
    try {
      const query = req.query.query as string || '';
      const page = parseInt(req.query.page as string, 10) || 0;
      const pageSize = parseInt(req.query.pageSize as string, 10) || DEFAULT_PAGE_SIZE;
      const excludeIds = req.query.excludeIds 
        ? (req.query.excludeIds as string).split(',').map(id => parseInt(id, 10))
        : undefined;

      if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' });
      }

      const result = itemsService.searchItems({
        query,
        page,
        pageSize,
        excludeIds,
      });

      res.json(result);
    } catch (error) {
      console.error('Error searching items:', error);
      res.status(500).json({ error: 'Failed to search items' });
    }
  });

  /**
   * POST /api/items
   * Добавление нового элемента в очередь на создание
   * Body: { id?: number }
   */
  router.post('/', (req: Request, res: Response) => {
    try {
      const { id } = req.body;
      
      const newId = itemsService.queueNewItem(id);
      
      if (newId === -1) {
        return res.status(400).json({ error: 'ID already exists or duplicate request' });
      }

      res.status(201).json({ id: newId });
    } catch (error) {
      console.error('Error adding item:', error);
      res.status(500).json({ error: 'Failed to add item' });
    }
  });

  /**
   * GET /api/items/count
   * Получение общего количества элементов
   */
  router.get('/count', (req: Request, res: Response) => {
    try {
      const count = itemsService.getTotalCount();
      res.json({ count });
    } catch (error) {
      console.error('Error getting count:', error);
      res.status(500).json({ error: 'Failed to get count' });
    }
  });

  /**
   * GET /api/items/next-id
   * Получение следующего доступного ID для нового элемента
   */
  router.get('/next-id', (req: Request, res: Response) => {
    try {
      const nextId = itemsService.getNextId();
      res.json({ nextId });
    } catch (error) {
      console.error('Error getting next ID:', error);
      res.status(500).json({ error: 'Failed to get next ID' });
    }
  });

  return router;
}
