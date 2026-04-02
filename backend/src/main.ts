import cors from 'cors';
import express, { Application } from 'express';
import { createItemsRouter } from './routes/items';
import { createReorderRouter } from './routes/reorder';
import { createSelectionRouter } from './routes/selection';
import { ItemOrderService, ItemsService, SelectionService } from './services';

const PORT = process.env.PORT || 3001;

function createApp(): Application {
  const app = express();

  // Базовые миддлвари
  app.use(cors());
  app.use(express.json());

  // Сервисы которые будут использоваться в маршрутах
  const itemOrderService = new ItemOrderService();
  const itemsService = new ItemsService(itemOrderService);
  const selectionService = new SelectionService();

  // Роуты
  app.use('/api/items', createItemsRouter(itemsService));
  app.use('/api/selection', createSelectionRouter(selectionService));
  app.use('/api/reorder', createReorderRouter(itemOrderService, selectionService));

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  return app;
}

function startServer(): void {
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
