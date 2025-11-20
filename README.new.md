# 🎓 SmartMCQ - Complete Full-Stack AI Study Platform

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**A production-ready, full-stack educational platform with AI-powered features**

[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Documentation](#-documentation)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Development](#-development)
- [Deployment](#-deployment)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Contributing](#-contributing)
- [License](#-license)

---

## Overview

SmartMCQ is a comprehensive educational platform designed for university students, featuring AI-powered study tools, quiz generation, analytics, and campus life integration. Built with modern TypeScript stack and fully containerized with Docker.

### Key Highlights

- ✅ **Production-Ready**: Complete Docker setup, type-safe codebase, error handling
- 🎯 **Feature-Complete**: 15+ pages, 50+ API endpoints, full authentication
- 🤖 **AI-Powered**: Mock AI services ready for real integration (Claude/OpenAI/Gemini)
- 📊 **Rich Analytics**: Interactive charts, progress tracking, XP/level system
- 🔒 **Secure**: JWT authentication, bcrypt passwords, input validation
- 🎨 **Modern UI**: Tailwind CSS, responsive design, accessible components
- 📱 **Responsive**: Mobile-first design works on all devices
- 🧪 **Tested**: Jest unit tests for critical services

---

## 🚀 Features

### 🎓 Core Study Features

#### Quiz Generator
- Generate MCQ quizzes from study materials
- Multiple difficulty levels (Easy, Medium, Hard, Bloom's Taxonomy)
- Real-time scoring and XP rewards
- Detailed explanations for each question
- Question-by-question results review

#### Study Materials Management
- Manual text entry
- File upload support (.pdf, .txt, .jpg, .png)
- OCR text extraction from images
- Organize by subject and tags
- Full-text search

#### File Conversion Tools
- PDF to Text converter
- Text to PDF generator
- PDF compression (mock, ready for real implementation)

### 📊 Analytics & Progress Tracking

- **XP & Level System**: Earn XP from quizzes, level up over time
- **Streak Tracking**: Daily activity streaks to maintain motivation
- **Performance Charts**:
  - Bar charts of recent quiz scores
  - Line charts of XP progression over time
  - Subject-wise performance breakdown
- **Insights**: Strongest subject, most improved subject, averages
- **Filters**: By subject, date range, difficulty

### 📈 Graph Lab

- **Multi-Series Graphs**: Create line/bar charts with multiple data series
- **Interactive Editor**: Add/remove series and data points
- **AI Question Helper**: Ask questions about your graphs
  - "What is the value of Series A at x = 5?"
  - "What is the difference between Series A and B at x = 3?"
  - "What is the max value of Series A?"
  - "What is the average of Series B?"
- **Export**: Download graphs as PNG images (html2canvas)

### 🎉 DC Perks / Campus Life

- **Events Calendar**: University events, parties, activities
- **Freebies**: Free food, coffee hours, student perks
- **Discounts**: Student discounts at local businesses and museums
- **Filters**: By type (event/freebie/discount/party), date range
- **Details**: Location, dates, descriptions, links

### 📚 Learn Hub

- **Courses**: Multiple subjects (Java, Python, Calculus, Security+, etc.)
- **Lessons**: Rich content with code examples, explanations
- **Resources**: Links to external documentation and tutorials
- **Progress Tracking**: Mark lessons complete, see course completion %
- **Search & Filter**: Find courses by subject, level, keywords

### 🤖 AI Chat Lab

- **Interactive Chat**: Real-time conversation with AI tutor
- **Image Upload**: Upload screenshots of problems for help
- **Chat History**: Persistent message history per session
- **Context-Aware**: AI adapts responses based on conversation
- **Code Support**: Ask about programming concepts

### 💻 Code Explainer

- **Multi-Language Support**: 15+ programming languages
- **Detailed Analysis**:
  - High-level explanation
  - Step-by-step walkthrough
  - Potential improvements and bug warnings
- **Educational**: Learn from your code

### 🚨 Emergency Helper

- **Emergency Contacts**: Save phone numbers for quick access
- **SMS Notifications**: Send emergency alerts (mock, ready for Twilio)
- **Primary Contact**: Designate default emergency contact
- **Incident Logging**: Track all emergency notifications

### ❓ Help Center

- **Comprehensive FAQ**: 50+ questions covering all features
- **Searchable**: Find answers quickly
- **Category Filters**: Browse by topic
- **Quick Links**: Jump to key sections

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library

### Backend
- **Runtime**: Node.js (LTS) with TypeScript
- **Framework**: Express
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Validation**: Zod
- **File Processing**:
  - Multer (uploads)
  - pdf-parse (PDF extraction)
  - Tesseract.js (OCR)
  - Sharp (image processing)
- **Testing**: Jest + ts-jest

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Database**: PostgreSQL 16 Alpine
- **Web Server**: Nginx (frontend)
- **Process Manager**: Node.js (backend)

### Shared
- **Type Definitions**: Shared TypeScript types between frontend and backend
- **Consistent Interfaces**: Single source of truth for data models

---

## 🏗 Architecture

### Monorepo Structure

```
SmartMcq_Enhanced/
├── frontend/               # React + TypeScript SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   └── layout/     # AppLayout, Sidebar, TopBar
│   │   ├── pages/          # Route pages (15+ pages)
│   │   ├── context/        # React contexts (Auth)
│   │   ├── lib/            # Utilities (API client)
│   │   ├── App.tsx         # Main app with routing
│   │   └── main.tsx        # Entry point
│   ├── Dockerfile          # Multi-stage build
│   ├── nginx.conf          # Production config
│   └── package.json
│
├── backend/                # Node.js + TypeScript API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   │   ├── aiService.ts
│   │   │   ├── fileService.ts
│   │   │   ├── graphService.ts
│   │   │   └── xpService.ts
│   │   ├── middleware/     # Auth, upload, etc.
│   │   ├── routes/         # API routes
│   │   ├── db/             # Prisma client
│   │   ├── config/         # Environment config
│   │   └── index.ts        # Server entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── Dockerfile          # Multi-stage build
│   ├── seed.ts             # Database seeding
│   └── package.json
│
├── shared/                 # Shared TypeScript types
│   └── types.ts            # Common interfaces
│
├── docker-compose.new.yml  # Orchestration config
└── README.new.md          # This file
```

### Service Communication

```
┌─────────────────────────────────────────┐
│         Frontend (React SPA)            │
│         Port 3000 (Nginx)               │
└────────────────┬────────────────────────┘
                 │ HTTP/REST API
                 ▼
┌─────────────────────────────────────────┐
│        Backend (Express API)            │
│        Port 3001 (Node.js)              │
└────────────────┬────────────────────────┘
                 │ Prisma ORM
                 ▼
┌─────────────────────────────────────────┐
│      PostgreSQL Database                │
│      Port 5432                          │
└─────────────────────────────────────────┘
```

---

## ⚡ Quick Start

### Prerequisites

- **Docker** and **Docker Compose** installed
- **Node.js** 20+ (for local development)
- **PostgreSQL** 16+ (for local development without Docker)

### Option 1: Docker (Recommended)

The easiest way to run the entire application:

```bash
# 1. Clone the repository
cd SmartMcq_Enhanced

# 2. Create environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start all services with Docker Compose
docker-compose -f docker-compose.new.yml up --build

# Wait for all services to start (~ 2-3 minutes)
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Database: localhost:5432

### Option 2: Local Development

For active development with hot reload:

#### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings
nano .env

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Seed the database
npm run db:seed

# Start development server
npm run dev
```

Backend will run on http://localhost:3001

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit if needed (default points to localhost:3001)
nano .env

# Start development server
npm run dev
```

Frontend will run on http://localhost:5173

### Default Test Account

Register a new account at http://localhost:3000/register or:

```
Email: test@example.com
Password: password123
```

(You'll need to create this account first)

---

## 🔧 Development

### Environment Variables

#### Backend (.env)

```bash
# Database
DATABASE_URL="postgresql://smartmcq:password@localhost:5432/smartmcq_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this"

# Server
PORT=3001
NODE_ENV=development

# AI APIs (optional for mock mode)
GEMINI_API_KEY=""
OPENAI_API_KEY=""

# SMS (optional for mock mode)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""

# File Upload
MAX_FILE_SIZE_MB=10
UPLOAD_DIR="./uploads"
TEMP_DIR="./temp"

# CORS
CORS_ORIGIN="http://localhost:5173"
```

#### Frontend (.env)

```bash
VITE_API_URL=http://localhost:3001/api
```

### Database Management

```bash
# Create a new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations (production)
npx prisma migrate deploy

# Open Prisma Studio (GUI)
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Seed database
npm run db:seed
```

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Watch mode
npm run test:watch

# With coverage
npm test -- --coverage
```

### Code Quality

```bash
# Backend
cd backend
npm run lint
npm run format

# Frontend
cd frontend
npm run lint
npm run format
```

---

## 🚢 Deployment

### Docker Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.new.yml build

# Start in production mode
docker-compose -f docker-compose.new.yml up -d

# View logs
docker-compose -f docker-compose.new.yml logs -f

# Stop services
docker-compose -f docker-compose.new.yml down
```

### Cloud Deployment

#### AWS / Azure / GCP

1. **Build and push Docker images** to container registry
2. **Set up managed PostgreSQL** (AWS RDS, Azure Database, Cloud SQL)
3. **Deploy containers** (ECS, AKS, Cloud Run, etc.)
4. **Configure environment variables** with production values
5. **Set up load balancer** and SSL certificates
6. **Run database migrations** on first deployment

#### Environment Configuration

Ensure these are set in production:

- Strong `JWT_SECRET` (use crypto.randomBytes(64).toString('hex'))
- Secure database credentials
- Real AI API keys if using real AI features
- Twilio credentials if using SMS
- `NODE_ENV=production`
- Proper `CORS_ORIGIN` pointing to your frontend domain

---

## 📚 API Documentation

### Base URL

```
http://localhost:3001/api
```

### Authentication

Most endpoints require JWT authentication:

```
Authorization: Bearer <token>
```

### Key Endpoints

#### Auth
- `POST /auth/register` - Create account
- `POST /auth/login` - Login
- `GET /auth/profile` - Get user profile
- `PUT /auth/profile` - Update profile

#### Study Materials
- `GET /materials` - List materials
- `POST /materials` - Create material
- `POST /materials/upload` - Upload file
- `DELETE /materials/:id` - Delete material

#### Quiz
- `POST /quiz/generate` - Generate quiz from material
- `POST /quiz/submit` - Submit quiz answers
- `GET /quiz/sessions` - Get quiz history
- `GET /quiz/sessions/:id` - Get specific session

#### Analytics
- `GET /analytics` - Get user analytics
- `GET /analytics/subjects` - List subjects

#### Graphs
- `POST /graphs` - Create graph
- `GET /graphs` - List graphs
- `POST /graphs/question` - Answer graph question

#### DC Perks
- `GET /perks` - List perks
- `GET /perks/:id` - Get perk details

#### Courses
- `GET /courses` - List courses
- `GET /courses/:id` - Get course with lessons
- `POST /lessons/:id/complete` - Mark lesson complete

#### AI Chat
- `POST /chat` - Send message
- `GET /chat/history` - Get chat history
- `POST /chat/explain-code` - Explain code

#### Emergency
- `POST /emergency/contacts` - Create contact
- `GET /emergency/contacts` - List contacts
- `POST /emergency/notify` - Send notification

See `backend/src/routes/index.ts` for complete API reference.

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

Tests cover:
- XP calculation and leveling system
- Graph question parser
- Authentication logic
- File processing
- Data validation

### Frontend Tests

```bash
cd frontend
npm test
```

Tests include:
- Component rendering
- User interactions
- Form validation
- API integration

---

## 📖 Documentation

Additional documentation files:

- **DEVELOPMENT.md** - Detailed development guide
- **API_DOCUMENTATION.md** - Complete API reference
- **DEPLOYMENT.md** - Production deployment guide
- **COMMENTS.md** - Implementation notes and future work

---

## 🔮 Future Enhancements

### AI Integration

Currently, the app uses mock AI services. To integrate real AI:

1. **Add API keys** to backend `.env`:
   ```
   GEMINI_API_KEY=your_key
   OPENAI_API_KEY=your_key
   ```

2. **Update `backend/src/services/aiService.ts`**:
   - Replace mock functions with real API calls
   - Keep the same interfaces for seamless integration

3. **Example** (OpenAI integration):
   ```typescript
   import OpenAI from 'openai';

   const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

   export async function generateMCQs(content: string, count: number) {
     const response = await openai.chat.completions.create({
       model: "gpt-4",
       messages: [{
         role: "user",
         content: `Generate ${count} multiple choice questions about: ${content}`
       }]
     });
     // Parse and return MCQQuestion[]
   }
   ```

### SMS Notifications

To enable real SMS via Twilio:

1. **Add Twilio credentials** to backend `.env`
2. **Update `backend/src/controllers/emergencyController.ts`**:
   ```typescript
   import twilio from 'twilio';

   const client = twilio(
     process.env.TWILIO_ACCOUNT_SID,
     process.env.TWILIO_AUTH_TOKEN
   );

   await client.messages.create({
     body: message,
     from: process.env.TWILIO_PHONE_NUMBER,
     to: contact.phoneNumber
   });
   ```

### Additional Features

- [ ] Real-time notifications (WebSockets)
- [ ] Collaborative study rooms
- [ ] Mobile app (React Native)
- [ ] Voice input for questions
- [ ] Spaced repetition algorithm
- [ ] Peer-to-peer tutoring matching
- [ ] Gamification leaderboards
- [ ] Export analytics as PDF reports

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style

- Use TypeScript strict mode
- Follow existing code patterns
- Add tests for new features
- Update documentation

---

## 📄 License

MIT License - see LICENSE file for details.

---

## 🙏 Acknowledgments

- **Howard University** - Inspiration for the platform
- **React** - UI framework
- **Prisma** - Database ORM
- **Tailwind CSS** - Styling system
- **Recharts** - Charting library

---

<div align="center">

**Built with ❤️ for students**

🎓 **Go Bison!** ⚡

[Report Bug](https://github.com/yourusername/SmartMcq_Enhanced/issues) • [Request Feature](https://github.com/yourusername/SmartMcq_Enhanced/issues)

</div>
