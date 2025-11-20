# 🤖 CLAUDE.md - Developer Guide for AI Agents

This file helps future AI agents (like Claude) understand the SmartMCQ codebase quickly and extend features efficiently.

## 📁 Project Structure Overview

### Monorepo Layout

```
SmartMcq_Enhanced/
├── frontend/          # React + TypeScript + Vite
├── backend/           # Node.js + Express + Prisma
├── shared/            # Shared TypeScript types
└── docker-compose.new.yml
```

## 🎯 Key Entry Points

### Frontend Entry Points

1. **`frontend/src/main.tsx`** - React app bootstrap
2. **`frontend/src/App.tsx`** - Main routing and auth wrapper
3. **`frontend/src/context/AuthContext.tsx`** - Authentication state management
4. **`frontend/src/lib/api.ts`** - API client for all backend calls
5. **`frontend/src/components/layout/AppLayout.tsx`** - Main layout wrapper

**Page Components**: All in `frontend/src/pages/`
- Each page is self-contained with its own state management
- Uses React hooks (useState, useEffect, useAuth)
- Tailwind CSS for styling
- Lucide React for icons

### Backend Entry Points

1. **`backend/src/index.ts`** - Express server startup
2. **`backend/src/routes/index.ts`** - All API routes defined here
3. **`backend/prisma/schema.prisma`** - Database schema (single source of truth)
4. **`backend/src/controllers/`** - Request handlers for each feature
5. **`backend/src/services/`** - Business logic and reusable services

**Key Services**:
- `aiService.ts` - Mock AI responses (swap with real AI)
- `fileService.ts` - PDF/OCR/file processing
- `graphService.ts` - Graph question parser
- `xpService.ts` - XP/level calculations

### Shared Types

**`shared/types.ts`** - All TypeScript interfaces used by both frontend and backend
- Import with `@shared/types` in frontend
- Import with `../../../shared/types` in backend

## 🔧 How to Extend Features

### Adding a New API Endpoint

1. **Define types** in `shared/types.ts`:
   ```typescript
   export interface NewFeature {
     id: string;
     userId: string;
     data: string;
   }
   ```

2. **Add database model** in `backend/prisma/schema.prisma`:
   ```prisma
   model NewFeature {
     id     String @id @default(uuid())
     userId String
     data   String
     user   User   @relation(fields: [userId], references: [id])
   }
   ```

3. **Run migration**:
   ```bash
   cd backend
   npx prisma migrate dev --name add_new_feature
   ```

4. **Create controller** in `backend/src/controllers/newFeatureController.ts`:
   ```typescript
   import { Response } from 'express';
   import { AuthRequest } from '../middleware/auth';
   import prisma from '../db/client';

   export async function createFeature(req: AuthRequest, res: Response) {
     const { data } = req.body;
     const feature = await prisma.newFeature.create({
       data: { userId: req.userId!, data }
     });
     res.json(feature);
   }
   ```

5. **Add routes** in `backend/src/routes/index.ts`:
   ```typescript
   import * as newFeatureController from '../controllers/newFeatureController';
   router.post('/new-feature', authMiddleware, newFeatureController.createFeature);
   ```

6. **Add API method** in `frontend/src/lib/api.ts`:
   ```typescript
   async createNewFeature(data: string) {
     const response = await this.client.post('/new-feature', { data });
     return response.data;
   }
   ```

7. **Create frontend page** in `frontend/src/pages/NewFeaturePage.tsx`:
   ```typescript
   import { useState } from 'react';
   import { api } from '@/lib/api';

   export default function NewFeaturePage() {
     const [data, setData] = useState('');

     const handleSubmit = async () => {
       await api.createNewFeature(data);
     };

     return (/* JSX */);
   }
   ```

8. **Add route** in `frontend/src/App.tsx`:
   ```typescript
   <Route path="/new-feature" element={<NewFeaturePage />} />
   ```

9. **Add nav link** in `frontend/src/components/layout/Sidebar.tsx`

### Replacing Mock AI with Real AI

**Location**: `backend/src/services/aiService.ts`

Current functions use deterministic mocks. To integrate real AI:

```typescript
import OpenAI from 'openai';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateMCQs(content: string, count: number, difficulty: string, subject: string) {
  const prompt = `Generate ${count} multiple choice questions about ${subject} at ${difficulty} level based on this content:\n\n${content}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
  });

  // Parse response and return MCQQuestion[]
  const questions = parseAIResponse(response.choices[0].message.content);
  return questions;
}
```

**Keep the same function signatures** so frontend/backend integration remains unchanged.

## 🗄️ Database Schema Understanding

### Core Models

- **User** - Authentication + XP/level/streak
- **StudyMaterial** - User's study content
- **QuizSession** - Completed quizzes with answers
- **GraphProblem** - Saved graph configurations
- **Course/Lesson** - Learning content
- **DcPerk** - Campus events/perks
- **AiChatMessage** - Chat history
- **EmergencyContact** - Emergency phone numbers

### Relations

- User has many StudyMaterials, QuizSessions, GraphProblems, etc.
- Course has many Lessons
- CourseProgress tracks user progress per course
- LessonProgress tracks completion per lesson

## 🎨 Frontend Architecture

### State Management

- **Global State**: AuthContext (`frontend/src/context/AuthContext.tsx`)
- **Local State**: useState in individual pages
- **Server State**: Direct API calls (no React Query, but easy to add)

### Styling System

Uses Tailwind CSS with custom classes in `frontend/src/index.css`:

- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger`
- `.input` - Form inputs
- `.card` - Card containers
- `.badge`, `.badge-primary`, `.badge-success`, etc.

### Form Handling

Uses React Hook Form with Zod validation:

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({ name: z.string().min(2) });
const { register, handleSubmit } = useForm({ resolver: zodResolver(schema) });
```

## 🔐 Authentication Flow

1. User logs in/registers via `LoginPage` or `RegisterPage`
2. Backend returns `{ token, user }` from `authController.login`
3. Frontend stores token in localStorage
4. AuthContext provides `user`, `token`, `login`, `logout` methods
5. API client adds `Authorization: Bearer <token>` to all requests
6. Protected routes check `useAuth().user` exists
7. Backend `authMiddleware` validates JWT and adds `req.userId`

## 🚀 Common Tasks

### Adding a New Page

1. Create `frontend/src/pages/MyNewPage.tsx`
2. Add route in `frontend/src/App.tsx`
3. Add nav link in `frontend/src/components/layout/Sidebar.tsx`

### Adding Database Field

1. Update `backend/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name description`
3. Update TypeScript types in `shared/types.ts`
4. Update controllers as needed

### Debugging

**Backend**:
```bash
cd backend
npm run dev  # Watch mode with tsx
# Check logs in console
```

**Frontend**:
```bash
cd frontend
npm run dev  # Vite dev server
# Check browser console and Network tab
```

**Database**:
```bash
cd backend
npx prisma studio  # Open GUI at http://localhost:5555
```

## 📊 Analytics Implementation

The analytics system tracks quiz performance:

1. **Data Collection**: QuizSession records all quiz results
2. **Calculations**: `analyticsController.getAnalytics` computes stats
3. **Visualization**: `AnalyticsPage` uses Recharts for graphs
4. **Filters**: Subject and date range filters via query params

## 📈 XP/Level System

**Logic**: `backend/src/services/xpService.ts`

- Level = floor(xp / 100) + 1
- Quiz score → XP gained (score / 2)
- Streak: consecutive days of activity

**Update Flow**:
1. User submits quiz
2. Calculate score and XP gained
3. Update user record (xp, level, streakDays, lastActivity)
4. Return new values to frontend

## 🎯 Testing Strategy

### Backend Tests

Located in `backend/src/**/__tests__/`

Run with: `npm test`

Focus on:
- Service logic (XP calculations, graph parser)
- Edge cases
- Data validation

### Frontend Tests

Would be in `frontend/src/**/__tests__/` (expandable)

Focus on:
- Component rendering
- User interactions
- Form validation

## 🐳 Docker Architecture

### Services

1. **postgres**: Database (port 5432)
2. **backend**: API server (port 3001)
3. **frontend**: Nginx serving static files (port 3000)

### Volumes

- `postgres_data`: Database persistence
- `backend_uploads`: Uploaded files
- `backend_temp`: Temporary files

### Networks

All services on `smartmcq-network` bridge network

## 🔄 CI/CD Suggestions

For production deployment:

1. **Build pipeline**:
   - Run tests
   - Type check (tsc --noEmit)
   - Lint
   - Build Docker images
   - Push to registry

2. **Deploy pipeline**:
   - Pull images
   - Run migrations
   - Update containers
   - Health checks

3. **Environment management**:
   - Store secrets in vault (AWS Secrets Manager, etc.)
   - Inject at runtime

## 💡 Tips for AI Agents

1. **Type Safety**: Always check `shared/types.ts` first for existing interfaces
2. **Consistency**: Follow existing patterns in similar features
3. **Error Handling**: Wrap async code in try-catch, return user-friendly messages
4. **Validation**: Use Zod schemas for input validation
5. **Database**: Use Prisma client (`prisma.model.operation()`)
6. **Authentication**: Protected routes need `authMiddleware`
7. **CORS**: Backend allows frontend origin (configured in `backend/src/config/index.ts`)

## 🎓 Learning Path

To understand the codebase:

1. Start with `shared/types.ts` - see all data models
2. Read `backend/prisma/schema.prisma` - understand database
3. Explore `backend/src/routes/index.ts` - see all API endpoints
4. Look at `frontend/src/App.tsx` - see all pages
5. Pick a feature (e.g., Quiz) and trace it end-to-end:
   - `QuizGeneratorPage.tsx` → `api.generateQuiz()` → `/api/quiz/generate` → `quizController.generateQuiz()` → `aiService.generateMCQs()`

## 🆘 Common Issues

**Port conflicts**: Change ports in `.env` files and `docker-compose.new.yml`

**Database connection**: Ensure DATABASE_URL is correct

**CORS errors**: Check `CORS_ORIGIN` in backend `.env`

**TypeScript errors**: Run `npx prisma generate` after schema changes

**Build failures**: Delete `node_modules` and reinstall

## 📞 Contact

For questions about this architecture or to extend features, refer to:
- This file (CLAUDE.md)
- README.new.md for user-facing docs
- Code comments in complex functions
- Prisma schema for database structure

---

**Remember**: The goal is maintainability and extensibility. Keep code clean, typed, and well-documented.
