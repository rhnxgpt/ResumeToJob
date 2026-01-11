# Resume Intelligence & Job Discovery Platform

An AI-powered platform that analyzes resumes, provides improvement insights, and aggregates live job listings from multiple portals into a unified dashboard.

![Platform Banner](https://img.shields.io/badge/AI-Powered-blue) ![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-green) ![Node.js](https://img.shields.io/badge/Node.js-Express-success)

## 🌟 Features

- **📄 Resume Upload**: Drag & drop or browse for PDF/DOCX resumes
- **🤖 AI Analysis**: Comprehensive resume scoring with Gemini 2.5 Flash
- **📊 Detailed Scoring**: Overall score (0-100) + 5 criteria evaluation
- **💡 Improvement Insights**: Actionable suggestions to enhance your resume
- **💪 Strengths & Weaknesses**: Honest analysis of your resume
- **🎯 Skill Recommendations**: Technical, tools, and soft skills to add
- **💼 Job Matching**: Live jobs from multiple portals via JSearch API
- **✨ Minimal UI**: Clean, fast, and mobile-responsive design

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **AI**: Google Gemini 2.5 Flash API
- **Jobs API**: RapidAPI (JSearch)
- **Resume Parsing**: `pdf-parse` (PDF), `mammoth` (DOCX)
- **Frontend**: Vanilla HTML, CSS, JavaScript

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Gemini API Key ([Get it here](https://makersuite.google.com/app/apikey))
- RapidAPI Key ([Get it here](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch))

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.template .env
```

Edit `.env` and add your API keys:

```env
GEMINI_API_KEY=your_gemini_api_key_here
RAPIDAPI_KEY=your_rapidapi_key_here
PORT=3000
```

### 3. Start the Server

```bash
npm start
```

The application will be available at: **http://localhost:3000**

## 📁 Project Structure

```
ResumeToJob/
├── server.js              # Express server & API routes
├── config/
│   └── prompts.js        # Gemini AI prompt templates
├── lib/
│   ├── resumeParser.js   # PDF/DOCX parsing
│   ├── aiAnalyzer.js     # Gemini AI integration
│   └── jobMatcher.js     # JSearch API integration
├── public/
│   ├── index.html        # Main application page
│   ├── css/
│   │   └── styles.css    # Minimal UI styles
│   └── js/
│       ├── app.js        # Application logic
│       └── components.js # UI components
├── package.json
├── .env.template
├── .gitignore
└── README.md
```

## 🎯 How It Works

1. **Upload Resume**: User uploads PDF or DOCX resume
2. **Parse**: Extract text from resume using `pdf-parse` or `mammoth`
3. **AI Analysis**: Send to Gemini API for comprehensive analysis
   - Overall score (0-100)
   - 5 criteria evaluation
   - Improvement suggestions
   - Strengths & weaknesses
   - Skill recommendations
   - Job query generation
4. **Job Search**: Query JSearch API with AI-generated search terms
5. **Display**: Show unified dashboard with all insights + jobs

## 🔧 API Endpoints

### `POST /api/analyze`

Upload and analyze a resume.

**Request**: `multipart/form-data` with `resume` file

**Response**:
```json
{
  "success": true,
  "resume": { "name": "...", "email": "...", "phone": "..." },
  "analysis": {
    "scoring": { "overallScore": 75, "classification": "Good", "criteria": [...] },
    "improvements": [...],
    "summary": { "summary": "..." },
    "strengths": [...],
    "weaknesses": [...],
    "skillAddOns": { "technical": [...], "tools": [...], "soft": [...] }
  },
  "jobs": [...]
}
```

### `POST /api/jobs`

Search for jobs (standalone).

**Request**:
```json
{
  "queries": ["Software Engineer", "Python Developer"]
}
```

**Response**:
```json
{
  "success": true,
  "jobs": [...]
}
```

### `GET /api/health`

Health check endpoint.

## 🎨 UI/UX Features

- ✨ Clean, minimal design
- 📱 Fully responsive (mobile-first)
- ⚡ Progressive loading states
- 🎭 Smooth animations
- 🎯 Drag & drop file upload
- 📊 Animated score visualization
- 🔄 One-click resume re-analysis

## 🚧 Future Enhancements

- 🔐 User authentication
- 💾 Resume versioning & history
- 📥 Export analysis as PDF
- 🎯 Job filters & preferences
- 💳 Premium features (more analyses, advanced insights)
- 📧 Email alerts for new jobs
- 🌐 Multi-language support

## 📝 License

MIT License

## 🙏 Acknowledgments

- **Google Gemini AI** for powerful resume analysis
- **JSearch API** for job aggregation
- **pdf-parse** and **mammoth** for document parsing

---

**Built with ❤️ for job seekers worldwide**
