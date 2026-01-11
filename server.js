require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import modules
const resumeParser = require('./lib/resumeParser');
const aiAnalyzer = require('./lib/aiAnalyzer');
const jobMatcher = require('./lib/jobMatcher');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'));
        }
    }
});

// Initialize AI services
try {
    aiAnalyzer.initialize(process.env.GEMINI_API_KEY);
    jobMatcher.initialize(process.env.RAPIDAPI_KEY);
    console.log('✓ AI services initialized successfully');
} catch (error) {
    console.error('✗ Failed to initialize AI services:', error.message);
    console.error('Please check your .env file and ensure API keys are set correctly.');
}

// Routes

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            aiAnalyzer: !!aiAnalyzer.model,
            jobMatcher: !!jobMatcher.apiKey
        }
    });
});

/**
 * Upload and analyze resume endpoint
 */
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
    let filePath = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
        }

        filePath = req.file.path;
        console.log(`Processing resume: ${req.file.originalname}`);

        // Step 1: Parse resume
        console.log('Step 1: Parsing resume...');
        const fileBuffer = fs.readFileSync(filePath);
        const parsedResume = await resumeParser.parse(fileBuffer, req.file.mimetype);
        console.log('✓ Resume parsed successfully');

        // Step 2: AI Analysis
        console.log('Step 2: Analyzing with AI...');
        const analysis = await aiAnalyzer.analyzeResume(parsedResume.rawText);
        console.log('✓ AI analysis completed');

        // Step 3: Find matching jobs
        console.log('Step 3: Finding matching jobs...');
        const jobs = await jobMatcher.searchJobs(analysis.jobQueries || []);
        console.log(`✓ Found ${jobs.length} matching jobs`);

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        // Return complete analysis
        res.json({
            success: true,
            resume: {
                name: parsedResume.name,
                email: parsedResume.email,
                phone: parsedResume.phone
            },
            analysis: {
                scoring: analysis.scoring,
                improvements: analysis.improvements,
                summary: analysis.summary,
                strengths: analysis.strengths,
                weaknesses: analysis.weaknesses,
                skillAddOns: analysis.skillAddOns
            },
            jobs
        });

    } catch (error) {
        console.error('Error processing resume:', error);

        // Clean up file on error
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.status(500).json({
            success: false,
            error: error.message || 'Failed to process resume'
        });
    }
});

/**
 * Search jobs endpoint (standalone)
 */
app.post('/api/jobs', async (req, res) => {
    try {
        const { queries } = req.body;

        if (!queries || !Array.isArray(queries) || queries.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Queries array is required'
            });
        }

        const jobs = await jobMatcher.searchJobs(queries);

        res.json({
            success: true,
            jobs
        });

    } catch (error) {
        console.error('Error searching jobs:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to search jobs'
        });
    }
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File size exceeds 5MB limit'
            });
        }
    }

    console.error('Unhandled error:', error);
    res.status(500).json({
        success: false,
        error: error.message || 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  Resume Intelligence & Job Discovery Platform             ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    console.log(`🚀 Server running at: http://localhost:${PORT}`);
    console.log(`📝 Upload resumes and get AI-powered insights + job matches\n`);

    if (!process.env.GEMINI_API_KEY || !process.env.RAPIDAPI_KEY) {
        console.log('⚠️  WARNING: API keys not configured!');
        console.log('   Please create a .env file with your API keys.');
        console.log('   See .env.template for reference.\n');
    }
});
