const { GoogleGenerativeAI } = require('@google/generative-ai');
const prompts = require('../config/prompts');

/**
 * AI Analyzer Module
 * Handles all Gemini AI interactions for resume analysis
 */

class AIAnalyzer {
    constructor() {
        this.genAI = null;
        this.model = null;
    }

    /**
     * Initialize Gemini AI
     * @param {string} apiKey - Gemini API key
     */
    initialize(apiKey) {
        if (!apiKey) {
            throw new Error('Gemini API key is required');
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    }

    /**
     * Complete resume analysis
     * @param {string} resumeText - Resume text to analyze
     * @returns {Promise<Object>} Complete analysis results
     */
    async analyzeResume(resumeText) {
        if (!this.model) {
            throw new Error('AI Analyzer not initialized. Call initialize() first.');
        }

        try {
            // Run all analyses in parallel for speed
            const [scoring, improvements, summary, analysis, jobQueries] = await Promise.all([
                this.getResumeScore(resumeText),
                this.getImprovements(resumeText),
                this.getSummary(resumeText),
                this.getAnalysis(resumeText),
                this.getJobQueries(resumeText)
            ]);

            return {
                scoring,
                improvements,
                summary,
                ...analysis,
                jobQueries,
                success: true
            };
        } catch (error) {
            console.error('AI analysis error:', error);
            throw new Error('Failed to analyze resume with AI');
        }
    }

    /**
     * Get resume score and criteria evaluation
     * @param {string} resumeText - Resume text
     * @returns {Promise<Object>} Scoring results
     */
    async getResumeScore(resumeText) {
        const prompt = prompts.resumeScoring(resumeText);
        const result = await this.generateContent(prompt);
        return this.parseJSON(result);
    }

    /**
     * Get improvement suggestions
     * @param {string} resumeText - Resume text
     * @returns {Promise<Array>} Improvement suggestions
     */
    async getImprovements(resumeText) {
        const prompt = prompts.improvements(resumeText);
        const result = await this.generateContent(prompt);
        return this.parseJSON(result);
    }

    /**
     * Get resume summary insight
     * @param {string} resumeText - Resume text
     * @returns {Promise<Object>} Summary insight
     */
    async getSummary(resumeText) {
        const prompt = prompts.summary(resumeText);
        const result = await this.generateContent(prompt);
        return this.parseJSON(result);
    }

    /**
     * Get strengths, weaknesses, and skill recommendations
     * @param {string} resumeText - Resume text
     * @returns {Promise<Object>} Analysis results
     */
    async getAnalysis(resumeText) {
        const prompt = prompts.analysis(resumeText);
        const result = await this.generateContent(prompt);
        return this.parseJSON(result);
    }

    /**
     * Get job search queries based on resume
     * @param {string} resumeText - Resume text
     * @returns {Promise<Array>} Job search queries
     */
    async getJobQueries(resumeText) {
        const prompt = prompts.jobQueries(resumeText);
        const result = await this.generateContent(prompt);
        return this.parseJSON(result);
    }

    /**
     * Generate content using Gemini
     * @param {string} prompt - Prompt text
     * @returns {Promise<string>} Generated content
     */
    async generateContent(prompt) {
        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API error:', error);
            throw error;
        }
    }

    /**
     * Parse JSON response from AI (with cleanup)
     * @param {string} text - AI response text
     * @returns {Object|Array} Parsed JSON
     */
    parseJSON(text) {
        try {
            // Remove markdown code blocks if present
            let cleaned = text.trim();
            if (cleaned.startsWith('```json')) {
                cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            } else if (cleaned.startsWith('```')) {
                cleaned = cleaned.replace(/```\n?/g, '');
            }

            return JSON.parse(cleaned.trim());
        } catch (error) {
            console.error('JSON parsing error:', error);
            console.error('Raw text:', text);
            throw new Error('Failed to parse AI response as JSON');
        }
    }
}

module.exports = new AIAnalyzer();
