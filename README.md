# 🎓 SmartMCQ - Howard University AI Study Platform

<div align="center">

![SmartMCQ Logo](https://img.shields.io/badge/SmartMCQ-Howard_University-003A63?style=for-the-badge&logo=graduation-cap)
![Microservices](https://img.shields.io/badge/Architecture-Microservices-E51937?style=for-the-badge&logo=docker)
![AI Powered](https://img.shields.io/badge/AI-Google_Gemini-FFD700?style=for-the-badge&logo=google)

**Meet Bison_G 🐃⚡ - Your AI Study Buddy!**

*A Complete University Assistant Platform with 9 Microservices*

</div>

---

## 🚀 Quick Start (5 Minutes!)

### Prerequisites
- Docker & Docker Compose installed
- Google Gemini API key ([Get it here](https://makersuite.google.com/app/apikey))

### Setup

1. **Clone & Navigate**
```bash
cd SmartMCQ-Enhanced
```

2. **Create .env file**
```bash
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

3. **Launch Everything!**
```bash
docker-compose up --build
```

4. **Open Your Browser**
```
Frontend: http://localhost:8000/frontend/index.html
API Gateway: http://localhost:8000
AI Service: http://localhost:8007
```

---

## 🎯 Features

### 🤖 AI-Powered Study Tools
- **MCQ Generator**: Create unlimited practice questions on any topic
- **Exam Solver**: Get step-by-step solutions with explanations
- **Bison_G Study Buddy**: Chat with AI tutor (visual/auditory/kinesthetic learning)
- **Smart Summarizer**: Convert long texts into concise notes
- **Visual Learning**: Upload charts/graphs, get AI explanations

### 📚 Professor & Course Intel
- **Professor Ratings**: RateMyProfessor integration
- **Past Exams Database**: Download previous years' exams
- **Course Reviews**: Student feedback and tips
- **Assignment History**: See what professors typically assign

### 📸 Document Scanner (CamScanner Clone)
- **OCR Text Extraction**: Extract text from images
- **Format Conversion**: Image → PDF/Word/Text
- **Image Compression**: Reduce file sizes
- **One-Click Processing**: All formats at once

### 🎉 Campus Life
- **Events Calendar**: Howard events & activities
- **DC Happenings**: Local events and news
- **Instagram Feed**: Social updates from Howard accounts
- **Club Directory**: Find and join student organizations

### 🚗 Uber Integration
- **Quick Ride Requests**: Call Uber without leaving the app
- **SMS Notifications**: Real-time ride updates
- **Price Estimates**: Know costs before booking

### 🚨 Campus Safety
- **Safety Alerts**: Real-time campus notifications
- **Emergency Contacts**: Quick access to campus police
- **Incident Reporting**: Report safety concerns

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      API GATEWAY (Port 8000)                 │
│              Routes all requests to microservices            │
└─────────────────────────────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
    ┌───▼────┐         ┌─────▼─────┐       ┌─────▼─────┐
    │  Auth  │         │   AI      │       │  Career   │
    │ :8001  │         │  :8007    │       │  :8004    │
    └───┬────┘         └─────┬─────┘       └─────┬─────┘
        │                    │                    │
    ┌───▼────┐         ┌─────▼─────┐       ┌─────▼─────┐
    │Academic│         │SmartScan  │       │Campus Life│
    │ :8002  │         │  :8003    │       │  :8005    │
    └───┬────┘         └─────┬─────┘       └─────┬─────┘
        │                    │                    │
    ┌───▼────────────────────▼────────────────────▼─────┐
    │          PostgreSQL Database (Port 5432)          │
    │        Stores: Users, Notes, Professors, etc.     │
    └───────────────────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │ ScraperWorker   │
                    │ (Background)    │
                    └─────────────────┘
```

### Microservices Overview

| Service | Port | Purpose |
|---------|------|---------|
| **ApiGateway** | 8000 | Entry point, routes requests |
| **AuthService** | 8001 | User authentication & JWT |
| **AcademicService** | 8002 | Notes & study materials |
| **SmartScanService** | 8003 | OCR & document processing |
| **CareerService** | 8004 | Professors, courses, exams |
| **CampusLifeService** | 8005 | Events, clubs, Uber |
| **SafetyService** | 8006 | Safety alerts |
| **AIService** | 8007 | Gemini AI integration |
| **ScraperWorker** | - | Background data scraping |
| **PostgreSQL** | 5432 | Shared database |

---

## 📖 API Documentation

### AI Endpoints

#### Generate MCQs
```bash
POST http://localhost:8000/ai/mcq-generator
Content-Type: application/json

{
  "topic": "Data Structures",
  "difficulty": "medium",
  "num_questions": 5
}
```

#### Solve Exam Question
```bash
POST http://localhost:8000/ai/exam-solver
Content-Type: application/json

{
  "question": "What is the time complexity of binary search?",
  "options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"]
}
```

#### Chat with Bison_G
```bash
POST http://localhost:8000/ai/study-buddy-chat
Content-Type: application/json

{
  "message": "Help me understand recursion",
  "learning_style": "visual"
}
```

### Document Scanner Endpoints

#### OCR Extract Text
```bash
POST http://localhost:8000/scan/ocr
Content-Type: multipart/form-data

file: [your_image.jpg]
```

#### Convert to PDF
```bash
POST http://localhost:8000/scan/convert-to-pdf
Content-Type: multipart/form-data

file: [your_image.jpg]
```

### Professor Search
```bash
GET http://localhost:8000/career/professors/search?name=Johnson
```

### Request Uber
```bash
POST http://localhost:8000/campus/uber/request
Content-Type: application/json

{
  "pickup_address": "Howard University",
  "dropoff_address": "Union Station",
  "phone_number": "+1234567890"
}
```

---

## 🎨 Frontend Features

Open `http://localhost:8000/frontend/index.html` to see:

- 🎯 **Interactive Demo**: Try all features live
- 🐃 **Bison_G Mascot**: Animated study buddy
- 📊 **Real-time Stats**: Service health monitoring
- 🎮 **Quick Actions**: One-click feature access
- 🌙 **Modern UI**: Howard University themed

---

## 🔧 Development

### Add New Microservice

1. Create service folder: `mkdir NewService`
2. Add files:
   ```
   NewService/
   ├── Dockerfile
   ├── requirements.txt
   └── app/
       ├── __init__.py
       ├── main.py
       ├── router.py
       └── models.py
   ```
3. Update `docker-compose.yml`
4. Update ApiGateway routes

### Database Migrations

```bash
# Access database
docker exec -it smartmcq-postgres psql -U smartmcq -d smartdb

# List tables
\dt

# Query data
SELECT * FROM professor;
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f aiservice
docker-compose logs -f scraperworker
```

---

## 🎓 For Your Demo

### Key Talking Points

1. **Microservices Architecture**
   - "Each service is independent and scalable"
   - "Services communicate via REST APIs"
   - "Docker containers ensure consistency"

2. **AI Integration**
   - "Using Google Gemini for advanced AI features"
   - "Bison_G adapts to different learning styles"
   - "Real-time MCQ generation and exam solving"

3. **Real-World Features**
   - "Complete document scanner like CamScanner"
   - "Professor ratings scraped from RateMyProfessor"
   - "Uber integration for student convenience"

4. **Howard University Focus**
   - "Designed specifically for Howard students"
   - "Scraped data from campus sources"
   - "DC events integration for student life"

### Demo Flow (9 AM Show!)

**5 Minutes: Introduction**
- Show architecture diagram
- Explain microservices concept
- Highlight Docker containerization

**10 Minutes: Live Demo**
1. Open frontend
2. Generate MCQs for a CS topic
3. Upload image → Show OCR extraction
4. Search for a professor → Show ratings
5. Chat with Bison_G
6. Request Uber (show simulation)

**5 Minutes: Code Walkthrough**
- Show docker-compose.yml
- Show AI service code
- Explain database schema

**5 Minutes: Q&A**
- Scalability questions → Docker Swarm/Kubernetes ready
- Security → JWT authentication
- Future → Mobile app, more AI features

---

## 🚀 Deployment (Optional)

### Deploy to AWS

```bash
# 1. Build images
docker-compose build

# 2. Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

docker tag smartmcq-apigateway:latest <account>.dkr.ecr.us-east-1.amazonaws.com/smartmcq-apigateway:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/smartmcq-apigateway:latest

# 3. Deploy with ECS/EKS
# Use AWS CloudFormation or Terraform
```

### Deploy to GCP

```bash
# 1. Build and push to GCR
gcloud builds submit --tag gcr.io/PROJECT_ID/smartmcq-apigateway

# 2. Deploy to Cloud Run
gcloud run deploy smartmcq --image gcr.io/PROJECT_ID/smartmcq-apigateway
```

---

## 🛠️ Troubleshooting

### Services Won't Start

```bash
# Check Docker
docker --version
docker-compose --version

# Rebuild everything
docker-compose down -v
docker-compose up --build
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Reset database
docker-compose down -v
docker volume rm smartmcq-enhanced_postgres_data
docker-compose up -d postgres
```

### Gemini API Errors

```bash
# Verify API key in .env
cat .env | grep GEMINI_API_KEY

# Test API key
curl -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}' \
  "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=YOUR_API_KEY"
```

---

## 📊 Testing

### Unit Tests (Optional)

```bash
# Install pytest
pip install pytest pytest-asyncio

# Run tests
pytest tests/
```

### API Testing

```bash
# Install httpie
pip install httpie

# Test endpoints
http POST localhost:8000/ai/generate prompt="Hello Bison_G!"
http GET localhost:8000/career/professors/search name=Johnson
```

---

## 🎯 Future Enhancements

- [ ] Mobile app (Flutter/React Native)
- [ ] Real-time notifications (WebSockets)
- [ ] Collaborative study rooms (video chat)
- [ ] Blockchain-verified credentials
- [ ] Voice assistant integration
- [ ] AR/VR study environments
- [ ] Machine learning study recommendations

---

## 👥 Contributors

**Your Name** - Howard University Computer Science  
Senior Project 2024

---

## 📄 License

MIT License - Feel free to use for your own projects!

---

## 🙏 Acknowledgments

- **Howard University** - For the amazing education
- **Google Gemini** - For AI capabilities
- **Docker** - For containerization
- **FastAPI** - For beautiful Python APIs
- **PostgreSQL** - For reliable data storage

---

<div align="center">

**Built with ❤️ at Howard University**

🐃 **Go Bison!** ⚡

[Demo](http://localhost:8000) • [Documentation](#) • [Report Bug](#)

</div>
