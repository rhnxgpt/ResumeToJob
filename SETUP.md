# 🚀 Quick Start Guide

## Resume Intelligence Platform - Setup in 3 Steps

### Step 1: Get Your API Keys ⚙️

#### Gemini API Key (Required)
1. Go to: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy your API key

#### RapidAPI Key for JSearch (Required)
1. Go to: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
2. Sign up or log in
3. Subscribe to a plan (free tier available with 100 requests/month)
4. Copy your **X-RapidAPI-Key** from the dashboard

---

### Step 2: Configure Environment 📝

Create a `.env` file in the **ResumeToJob** directory:

```bash
cd /Users/rohangupta/Documents/ResumeToJob
nano .env
```

Paste this content and **replace with your actual API keys**:

```env
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_KEY_HERE
RAPIDAPI_KEY=YOUR_ACTUAL_RAPIDAPI_KEY_HERE
PORT=3000
```

Save and exit (Ctrl+X, then Y, then Enter)

> ⚠️ **Important**: Never share or commit your `.env` file!

---

### Step 3: Start the Server 🎉

```bash
npm start
```

You should see:

```
╔════════════════════════════════════════════════════════════╗
║  Resume Intelligence & Job Discovery Platform             ║
╚════════════════════════════════════════════════════════════╝

🚀 Server running at: http://localhost:3000
📝 Upload resumes and get AI-powered insights + job matches
```

Open your browser and go to: **http://localhost:3000**

---

## ✅ Testing Your Setup

1. **Upload a resume** (PDF or DOCX)
2. Click **"Analyze Resume"**
3. Wait for AI analysis (5-10 seconds)
4. View your dashboard with:
   - Overall resume score
   - 5 criteria evaluation
   - Improvement suggestions
   - Strengths & weaknesses
   - Skill recommendations
   - Matching jobs from multiple portals

---

## 🆘 Troubleshooting

### Error: "Gemini API key is required"
→ Make sure you created the `.env` file with your actual API keys

### Error: "Failed to fetch jobs"
→ Check that your RapidAPI key is correct and you have available requests

### Port 3000 already in use
→ Change `PORT=3001` in your `.env` file

---

## 📚 Full Documentation

See [README.md](file:///Users/rohangupta/Documents/ResumeToJob/README.md) for complete documentation.

See [walkthrough.md](file:///Users/rohangupta/.gemini/antigravity/brain/013ea67c-7c0e-4faf-8886-450ed8693754/walkthrough.md) for implementation details.
