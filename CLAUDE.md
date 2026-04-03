# Todo App - React Native + Node.js

## Project Structure
- `frontend/` - React Native (Expo SDK 54) mobile app
- `backend/` - Node.js Express API server with SQLite (better-sqlite3)

## Tech Stack
### Frontend
- React Native 0.81 + Expo ~54
- React Navigation (native-stack)
- Axios for HTTP requests
- Screens: HomeScreen, AddTodoScreen, EditTodoScreen
- Components: TodoItem

### Backend
- Express 5.x
- better-sqlite3 (SQLite database)
- Port: 3001
- API prefix: `/api`

## Commands
### Frontend
```bash
cd frontend && npx expo start        # Start Expo dev server
cd frontend && npx expo start --ios  # Run on iOS simulator
cd frontend && npx expo start --android # Run on Android
```

### Backend
```bash
cd backend && node index.js  # Start backend server (port 3001)
```

## API Endpoints
- GET    /api/todos      - List all todos
- GET    /api/todos/:id  - Get single todo
- POST   /api/todos      - Create todo (body: { title, description? })
- PUT    /api/todos/:id  - Update todo (body: { title?, description?, completed? })
- DELETE /api/todos/:id  - Delete todo

## Database Schema
```sql
todos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  completed INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
)
```

## Conventions
- Frontend source code in `frontend/src/` (screens/, components/, services/)
- Backend is single file `backend/index.js` - consider splitting when adding features
- API base URL is configured in `frontend/src/services/api.js`
- Use UUID v4 for all entity IDs
