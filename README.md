# Менеджер элементов

Приложение для управления 1 000 000+ элементов с возможностью выбора, сортировки и перетаскивания.

## Возможности

- **Левая панель** — все элементы с фильтрацией по ID и добавлением новых
- **Правая панель** — выбранные элементы
- **Infinite Scroll** — подгрузка по 20 элементов
- **Drag & Drop** — перетаскивание между панелями и сортировка внутри своего блока
- **Сохранение состояния** — порядок и выбор сохраняются на сервере

## Технологии

- **Backend**: Express.js, TypeScript
- **Frontend**: React 18, TypeScript, Vite

## Запуск

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Сервер запустится на `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm run start:dev
```

Приложение откроется на `http://localhost:3000`

## API

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/items` | Получить элементы |
| GET | `/api/items/search?query=` | Поиск по ID |
| POST | `/api/items` | Добавить элемент |
| GET | `/api/selection` | Выбранные элементы |
| POST | `/api/selection/:id` | Выбрать элемент |
| DELETE | `/api/selection/:id` | Убрать элемент |
| PUT | `/api/reorder` | Изменить порядок |

## Структура проекта

```
test_fullstack/
├── backend/
│   ├── src/
│   │   ├── routes/      # HTTP роуты
│   │   ├── services/    # Бизнес-логика
│   │   ├── types/       # Интерфейсы и типы
│   │   ├── data.json    # 1M элементов
│   │   └── main.ts      # Точка входа
└── frontend/
    └── src/
        ├── components/  # UI компоненты
        ├── hooks/       # React хуки
        ├── services/    # API клиент
        └── types/       # Интерфейсы
```
