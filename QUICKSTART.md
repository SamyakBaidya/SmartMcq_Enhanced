# 🚀 QUICK START - 5 MINUTES TO DEMO!

## 📋 Step 1: Get Gemini API Key (2 minutes)

1. Go to: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key (looks like: `AIzaSyA...`)

## 📝 Step 2: Setup (1 minute)

```bash
# Copy environment template
cp .env.example .env

# Edit .env and paste your API key
nano .env
# OR use any text editor to edit .env

# Add this line with YOUR key:
GEMINI_API_KEY=AIzaSyA_YOUR_KEY_HERE
```

## 🐳 Step 3: Start Everything (2 minutes)

```bash
# Easy way:
./start.sh

# OR manually:
docker-compose up --build -d
```

Wait 30 seconds...

## ✅ Step 4: Verify It's Running

```bash
# Check all containers are running
docker-compose ps

# Should see 10 containers with "Up" status
```

## 🎉 Step 5: Open The App!

Open in your browser:
- **Frontend**: http://localhost:8000/frontend/index.html
- **API Docs**: http://localhost:8000/docs

## 🧪 Test These Features:

1. **Generate MCQs**
   - Topic: "Data Structures"
   - Difficulty: Medium
   - Questions: 3

2. **Solve Exam**
   - Paste any question
   - Get AI solution

3. **Chat with Bison_G**
   - Ask anything!

---

## 🚨 Troubleshooting

### Containers won't start?
```bash
docker-compose down -v
docker-compose up --build
```

### Gemini API not working?
- Check your API key in .env
- Make sure there's no spaces
- Key should start with `AIza`

### Port 8000 already in use?
```bash
# Find what's using it
lsof -i :8000

# Kill that process
kill -9 <PID>

# Restart
docker-compose up -d
```

---

## 📞 Need Help?

Check these files:
- README.md - Full documentation
- DEMO_GUIDE.md - Presentation guide
- docker-compose logs - See what's happening

---

## 🎯 You're Ready!

✅ Services running  
✅ Frontend accessible  
✅ AI working  
✅ Demo ready  

**GO CRUSH THAT PRESENTATION! 🐃⚡**
